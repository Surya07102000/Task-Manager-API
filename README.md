# Task Manager API v2.0

A comprehensive task management API built with Node.js, Express, TypeScript, and advanced API development techniques including REST APIs, GraphQL with subscriptions, WebSockets for real-time communication, TypeORM with PostgreSQL, and API versioning.

## 🚀 Features

### Core API Features
- **REST API** with proper HTTP methods and status codes
- **GraphQL API** with advanced features (subscriptions, complex queries, mutations)
- **Real-time WebSocket** communication using Socket.IO
- **GraphQL Subscriptions** for real-time updates
- **API Versioning** with URL-based and header-based approaches

### Advanced GraphQL Features
- **Subscriptions** for real-time task updates
- **Complex Queries** with filtering, sorting, and pagination
- **Custom Scalars** (Date, JSON)
- **DataLoader** for N+1 query optimization
- **Advanced Resolvers** with proper error handling
- **Type-safe Schema** with TypeScript

### Database & ORM
- **TypeORM** with PostgreSQL integration
- **Database Migrations** for schema management
- **Entity Relationships** with proper associations
- **Query Optimization** with indexes and DataLoaders

### Security & Authentication
- **JWT Authentication** with secure password hashing
- **Role-based Access Control** (User/Admin roles)
- **Input Validation** using class-validator
- **CORS Support** for cross-origin requests

### Development Features
- **TypeScript** for type safety
- **Hot Reload** with nodemon
- **Comprehensive Logging** with Morgan
- **Environment Configuration** with dotenv

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## 🛠️ Installation

### Quick Setup
```bash
# Clone the repository
git clone <repository-url>
cd task-manager

# Run the setup script
node setup.js
```

### Manual Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd task-manager
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp env.example .env
```

4. Configure environment variables in `.env`:
```env
# Server Configuration
PORT=4000
NODE_ENV=development
CORS_ORIGIN=*

# Database Configuration (PostgreSQL)
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password_here
DB_NAME=task_manager

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h
```

5. Create PostgreSQL database:
```bash
createdb task_manager
```

6. Run database migrations:
```bash
npm run migration:run
```

7. Start the server:
```bash
# Development mode
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:4000`

## 📚 API Documentation

### REST API Endpoints

#### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user

#### Tasks (v1)
- `GET /api/v1/tasks` - Get all tasks (with pagination and filtering)
- `GET /api/v1/tasks/:id` - Get a specific task
- `POST /api/v1/tasks` - Create a new task
- `PUT /api/v1/tasks/:id` - Update a task
- `DELETE /api/v1/tasks/:id` - Delete a task

#### Tasks (v2)
- `GET /api/v2/tasks` - Get all tasks (with priority ordering)
- `POST /api/v2/tasks` - Create a new task (with priority and dueDate support)

### GraphQL Endpoints

- **GraphQL Playground**: `http://localhost:4000/graphql`
- **WebSocket Subscriptions**: `ws://localhost:4000/graphql`

### WebSocket

- **Socket.IO**: Real-time communication for task updates
- **Events**: `taskCreated` - Broadcasted when a new task is created

## 🔧 API Usage Examples

### Authentication

#### Register a new user:
```bash
curl -X POST http://localhost:4000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### Login:
```bash
curl -X POST http://localhost:4000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Tasks

#### Create a task (v1):
```bash
curl -X POST http://localhost:4000/api/v1/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API docs"
  }'
```

#### Create a task (v2) with priority:
```bash
curl -X POST http://localhost:4000/api/v2/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "High priority task",
    "description": "This is urgent",
    "priority": "high",
    "dueDate": "2024-12-31"
  }'
```

#### Get tasks with pagination:
```bash
curl -X GET "http://localhost:4000/api/v1/tasks?page=1&limit=10&status=todo" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### GraphQL Queries

#### Get all tasks:
```graphql
query {
  tasks {
    id
    title
    description
    status
    priority
    dueDate
  }
}
```

#### Create a task:
```graphql
mutation {
  createTask(title: "New Task", description: "Task description") {
    id
    title
    description
    status
  }
}
```

## 🏗️ Project Structure

```
src/
├── graphql/
│   ├── codeFirstSchema.js    # GraphQL code-first implementation
│   └── schemaFirst.js        # GraphQL schema-first implementation
├── middleware/
│   └── auth.js              # JWT authentication middleware
├── models/
│   ├── index.js             # Database configuration and associations
│   ├── task.js              # Task model
│   └── user.js              # User model
├── routes/
│   ├── v1/
│   │   ├── auth.js          # Authentication routes
│   │   └── tasks.js         # Task routes (v1)
│   └── v2/
│       └── tasks.js         # Task routes (v2)
├── utils/
│   └── validators.js        # Input validation utilities
└── index.js                 # Main application entry point
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer YOUR_JWT_TOKEN
```

## 📊 Database Schema

### Users Table
- `id` (Primary Key)
- `name` (String, Required)
- `email` (String, Required, Unique)
- `password` (String, Required, Hashed)

### Tasks Table
- `id` (Primary Key)
- `title` (String, Required)
- `description` (Text, Optional)
- `status` (Enum: 'todo', 'in_progress', 'done')
- `priority` (Enum: 'low', 'medium', 'high')
- `dueDate` (Date, Optional)
- `userId` (Foreign Key)

## 🔄 API Versioning

The API supports multiple versioning strategies:

### URL-based Versioning
- `/api/v1/tasks` - Version 1 endpoints
- `/api/v2/tasks` - Version 2 endpoints (with enhanced features)

### Header-based Versioning
Include the `accept-version` header:
```
accept-version: v2
```

## 🌐 WebSocket Events

### Client Events
- `connection` - Client connects
- `disconnect` - Client disconnects

### Server Events
- `taskCreated` - Broadcasted when a new task is created

### WebSocket Usage Example
```javascript
const socket = io('http://localhost:4000');

socket.on('taskCreated', (task) => {
  console.log('New task created:', task);
});
```

## 🧪 Testing

Run the application in development mode:
```bash
npm run dev
```

The server will automatically restart when files change.

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 4000 |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRES_IN` | JWT expiration time | 24h |
| `DATABASE_STORAGE` | SQLite database file path | ./database.sqlite |

## 🚀 Production Deployment

1. Set up environment variables
2. Use a production database (PostgreSQL, MySQL)
3. Enable HTTPS
4. Set up proper logging
5. Configure reverse proxy (nginx)
6. Use PM2 for process management

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please open an issue in the repository.

---

**Built with ❤️ using Node.js, Express, GraphQL, and Socket.IO**
