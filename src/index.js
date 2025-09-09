const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const { ApolloServer } = require('apollo-server-express');
const codeFirstSchema = require('./graphql/codeFirstSchema');
const schemaFirst = require('./graphql/schemaFirst');
const { sequelize } = require('./models');
require('dotenv').config();

const authRoutes = require('./routes/v1/auth');
const v1Tasks = require('./routes/v1/tasks');
const v2Tasks = require('./routes/v2/tasks');
const authMiddleware = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// base routes
app.get('/', (req, res) => res.send('Task Manager API'));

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

// GraphQL: code-first mounted at /graphql/code-first
async function start() {
  const httpServer = http.createServer(app);
  const { Server } = require('socket.io');
  const io = new Server(httpServer, { cors: { origin: '*' } });
  app.set('io', io); // make io available in routes via req.app.get('io')

  // simple connection logging
  io.on('connection', socket => {
    console.log('socket connected', socket.id);
    socket.on('disconnect', () => console.log('socket disconnected', socket.id));
  });

  // Apollo servers
  const apolloCodeFirst = new ApolloServer({
    schema: codeFirstSchema,
    context: ({ req }) => ({ req })
  });
  await apolloCodeFirst.start();
  apolloCodeFirst.applyMiddleware({ app, path: '/graphql/code-first' });

  const apolloSchemaFirst = new ApolloServer({
    schema: schemaFirst,
    context: ({ req }) => ({ req })
  });
  await apolloSchemaFirst.start();
  apolloSchemaFirst.applyMiddleware({ app, path: '/graphql/schema-first' });

  // sync DB and start
  await sequelize.sync({ alter: true }); // for POC only; in prod use migrations
  const PORT = process.env.PORT || 4000;
  httpServer.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`GraphQL code-first: http://localhost:${PORT}/graphql/code-first`);
    console.log(`GraphQL schema-first: http://localhost:${PORT}/graphql/schema-first`);
  });
}

start().catch(err => {
  console.error(err);
  process.exit(1);
});
