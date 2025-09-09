# GraphQL Examples

This file contains example queries, mutations, and subscriptions for the Task Manager API.

## Authentication

### Register a new user
```graphql
mutation RegisterUser {
  register(input: {
    name: "John Doe"
    email: "john@example.com"
    password: "password123"
    role: USER
  }) {
    token
    user {
      id
      name
      email
      role
      createdAt
    }
  }
}
```

### Login
```graphql
mutation LoginUser {
  login(input: {
    email: "john@example.com"
    password: "password123"
  }) {
    token
    user {
      id
      name
      email
      role
    }
  }
}
```

## Task Queries

### Get current user info
```graphql
query GetMe {
  me {
    id
    name
    email
    role
    taskStats {
      total
      todo
      inProgress
      done
      overdue
    }
  }
}
```

### Get all tasks with pagination and filtering
```graphql
query GetTasks {
  tasks(
    filters: {
      status: TODO
      priority: HIGH
      search: "important"
    }
    sort: {
      field: DUE_DATE
      direction: ASC
    }
    pagination: {
      page: 1
      limit: 10
    }
  ) {
    tasks {
      id
      title
      description
      status
      priority
      dueDate
      isOverdue
      progress
      user {
        name
        email
      }
    }
    pagination {
      page
      limit
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
```

### Get my tasks with advanced filtering
```graphql
query GetMyTasks {
  myTasks(
    filters: {
      status: IN_PROGRESS
      tags: ["urgent", "frontend"]
      dueDateFrom: "2024-01-01T00:00:00Z"
      dueDateTo: "2024-12-31T23:59:59Z"
    }
    sort: {
      field: PRIORITY
      direction: DESC
    }
    pagination: {
      page: 1
      limit: 20
    }
  ) {
    tasks {
      id
      title
      description
      status
      priority
      dueDate
      tags
      estimatedHours
      actualHours
      isOverdue
      progress
      createdAt
      updatedAt
    }
    pagination {
      page
      limit
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
```

### Get overdue tasks
```graphql
query GetOverdueTasks {
  overdueTasks {
    id
    title
    description
    status
    priority
    dueDate
    isOverdue
    progress
    user {
      name
      email
    }
  }
}
```

### Get task statistics
```graphql
query GetTaskStats {
  taskStats {
    total
    todo
    inProgress
    done
    cancelled
    overdue
  }
}
```

### Get a specific task
```graphql
query GetTask {
  task(id: "task-uuid-here") {
    id
    title
    description
    status
    priority
    dueDate
    completedAt
    tags
    estimatedHours
    actualHours
    isOverdue
    progress
    user {
      id
      name
      email
    }
    createdAt
    updatedAt
  }
}
```

## Task Mutations

### Create a new task
```graphql
mutation CreateTask {
  createTask(input: {
    title: "Complete project documentation"
    description: "Write comprehensive README and API documentation"
    priority: HIGH
    dueDate: "2024-12-31T23:59:59Z"
    tags: ["documentation", "important"]
    estimatedHours: 8
  }) {
    id
    title
    description
    status
    priority
    dueDate
    tags
    estimatedHours
    isOverdue
    progress
    createdAt
  }
}
```

### Update a task
```graphql
mutation UpdateTask {
  updateTask(
    id: "task-uuid-here"
    input: {
      title: "Updated task title"
      description: "Updated description"
      status: IN_PROGRESS
      priority: URGENT
      actualHours: 4
    }
  ) {
    id
    title
    description
    status
    priority
    actualHours
    progress
    updatedAt
  }
}
```

### Mark task as complete
```graphql
mutation MarkTaskComplete {
  markTaskComplete(id: "task-uuid-here") {
    id
    title
    status
    completedAt
    progress
  }
}
```

### Mark task as in progress
```graphql
mutation MarkTaskInProgress {
  markTaskInProgress(id: "task-uuid-here") {
    id
    title
    status
    progress
  }
}
```

### Delete a task
```graphql
mutation DeleteTask {
  deleteTask(id: "task-uuid-here")
}
```

### Assign task to user (Admin only)
```graphql
mutation AssignTask {
  assignTaskToUser(
    taskId: "task-uuid-here"
    userId: "user-uuid-here"
  ) {
    id
    title
    user {
      id
      name
      email
    }
  }
}
```

## Subscriptions

### Subscribe to task creation
```graphql
subscription TaskCreated {
  taskCreated {
    id
    title
    description
    status
    priority
    user {
      name
      email
    }
    createdAt
  }
}
```

### Subscribe to task updates
```graphql
subscription TaskUpdated {
  taskUpdated {
    id
    title
    description
    status
    priority
    updatedAt
  }
}
```

### Subscribe to task deletion
```graphql
subscription TaskDeleted {
  taskDeleted
}
```

### Subscribe to task status changes
```graphql
subscription TaskStatusChanged {
  taskStatusChanged {
    id
    title
    status
    progress
    completedAt
    updatedAt
  }
}
```

## Complex Queries

### Get user with all their tasks and statistics
```graphql
query GetUserWithTasks {
  me {
    id
    name
    email
    role
    taskStats {
      total
      todo
      inProgress
      done
      overdue
    }
    tasks {
      id
      title
      status
      priority
      dueDate
      isOverdue
      progress
    }
  }
}
```

### Search tasks with multiple criteria
```graphql
query SearchTasks {
  myTasks(
    filters: {
      search: "documentation"
      status: TODO
      priority: HIGH
      tags: ["important"]
    }
    sort: {
      field: CREATED_AT
      direction: DESC
    }
  ) {
    tasks {
      id
      title
      description
      status
      priority
      tags
      createdAt
    }
  }
}
```

## Error Handling

All GraphQL operations return proper error messages. Common errors include:

- `Authentication required` - When trying to access protected resources without a valid token
- `Access denied` - When trying to access resources you don't have permission for
- `Task not found` - When trying to access a non-existent task
- `User with this email already exists` - When trying to register with an existing email
- `Invalid credentials` - When login fails

## Usage with Apollo Client

```javascript
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';

const httpLink = createHttpLink({
  uri: 'http://localhost:4000/graphql',
});

const authLink = setContext((_, { headers }) => {
  const token = localStorage.getItem('token');
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    }
  }
});

const client = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache()
});
```

## WebSocket Subscriptions

For real-time subscriptions, connect to the WebSocket endpoint:

```javascript
import { createClient } from 'graphql-ws';

const wsClient = createClient({
  url: 'ws://localhost:4000/graphql',
  connectionParams: {
    authorization: `Bearer ${token}`,
  },
});
```
