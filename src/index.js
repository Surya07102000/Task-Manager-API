const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const { ApolloServer } = require('apollo-server-express');
const { makeExecutableSchema } = require('@graphql-tools/schema');
const { WebSocketServer } = require('ws');
const { useServer } = require('graphql-ws/lib/use/ws');
const { Server: SocketIOServer } = require('socket.io');
require('dotenv').config();

// Import GraphQL schema and resolvers
const { typeDefs } = require('./graphql/schema');
const { resolvers } = require('./resolvers');
const { createContext } = require('./graphql/context');

// Import existing GraphQL implementations
const codeFirstSchema = require('./graphql/codeFirstSchema');
const schemaFirst = require('./graphql/schemaFirst');

// Import models and routes
const { sequelize } = require('./models');
const authRoutes = require('./routes/v1/auth');
const v1Tasks = require('./routes/v1/tasks');
const v2Tasks = require('./routes/v2/tasks');

const app = express();
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));
app.use(express.json());
app.use(morgan('dev'));

// Base routes
app.get('/', (req, res) => res.json({ 
  message: 'Task Manager API v2.0', 
  endpoints: {
    graphql: '/graphql',
    graphqlLegacy: {
      codeFirst: '/graphql/code-first',
      schemaFirst: '/graphql/schema-first'
    },
    rest: '/api/v1',
    websocket: 'ws://localhost:4000'
  }
}));

// REST routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/tasks', v1Tasks);
app.use('/api/v2/tasks', v2Tasks);

// Header-based simple versioning example middleware (optional)
app.use((req, res, next) => {
  const v = req.headers['accept-version'];
  if (v) req.apiVersion = v;
  next();
});

async function start() {
  const httpServer = http.createServer(app);
  
  // Socket.IO for REST API real-time features
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' }
  });
  app.set('io', io);

  // Socket.IO connection handling
  io.on('connection', (socket) => {
    console.log('Socket.IO client connected:', socket.id);
    
    socket.on('disconnect', () => {
      console.log('Socket.IO client disconnected:', socket.id);
    });

    // Join user-specific room for targeted notifications
    socket.on('join-user-room', (userId) => {
      socket.join(`user-${userId}`);
    });
  });

  // Create enhanced GraphQL schema
  const enhancedSchema = makeExecutableSchema({
    typeDefs,
    resolvers,
  });

  // Create WebSocket server for GraphQL subscriptions
  const wsServer = new WebSocketServer({
    server: httpServer,
    path: '/graphql',
  });

  const serverCleanup = useServer({
    schema: enhancedSchema,
    context: async (ctx) => {
      // Extract user from WebSocket connection
      let user;
      const token = ctx.connectionParams?.authorization?.replace('Bearer ', '');
      if (token) {
        try {
          const jwt = require('jsonwebtoken');
          const payload = jwt.verify(token, process.env.JWT_SECRET);
          const { User } = require('./models');
          user = await User.findByPk(payload.id);
        } catch (error) {
          console.warn('Invalid JWT token in WebSocket connection:', error.message);
        }
      }
      return { user };
    },
  }, wsServer);

  // Enhanced Apollo Server
  const apolloServer = new ApolloServer({
    schema: enhancedSchema,
    plugins: [
      {
        async serverWillStart() {
          return {
            async drainServer() {
              await serverCleanup.dispose();
            },
          };
        },
      },
    ],
    introspection: process.env.NODE_ENV !== 'production',
    formatError: (error) => {
      console.error('GraphQL Error:', error);
      return {
        message: error.message,
        code: error.extensions?.code,
        path: error.path,
      };
    },
  });

  // Legacy Apollo servers (keeping your existing implementations)
  const apolloCodeFirst = new ApolloServer({
    schema: codeFirstSchema,
    context: ({ req }) => ({ req })
  });

  const apolloSchemaFirst = new ApolloServer({
    schema: schemaFirst,
    context: ({ req }) => ({ req })
  });

  // Start all servers
  await apolloServer.start();
  await apolloCodeFirst.start();
  await apolloSchemaFirst.start();

  // Apply GraphQL middleware
  apolloServer.applyMiddleware({ app, path: '/graphql' });
  apolloCodeFirst.applyMiddleware({ app, path: '/graphql/code-first' });
  apolloSchemaFirst.applyMiddleware({ app, path: '/graphql/schema-first' });

  // Sync database and start server
  await sequelize.sync({ alter: true }); // for POC only; in prod use migrations
  
  const PORT = process.env.PORT || 4000;
  httpServer.listen(PORT, () => {
    console.log('🚀 Server running on http://localhost:' + PORT);
    console.log('📊 Enhanced GraphQL: http://localhost:' + PORT + '/graphql');
    console.log('🔌 WebSocket Subscriptions: ws://localhost:' + PORT + '/graphql');
    console.log('📊 Legacy GraphQL code-first: http://localhost:' + PORT + '/graphql/code-first');
    console.log('📊 Legacy GraphQL schema-first: http://localhost:' + PORT + '/graphql/schema-first');
    console.log('🌐 REST API: http://localhost:' + PORT + '/api/v1');
    console.log('📡 Socket.IO: ws://localhost:' + PORT);
  });
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  httpServer.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});

start().catch(err => {
  console.error('❌ Failed to start server:', err);
  process.exit(1);
});
