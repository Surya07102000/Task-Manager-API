const { gql } = require('graphql-tag');

const typeDefs = gql`
  scalar Date
  scalar JSON

  enum TaskStatus {
    TODO
    IN_PROGRESS
    DONE
    CANCELLED
  }

  enum TaskPriority {
    LOW
    MEDIUM
    HIGH
    URGENT
  }

  enum UserRole {
    USER
    ADMIN
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    isActive: Boolean!
    createdAt: Date!
    updatedAt: Date!
    tasks: [Task!]!
    taskStats: TaskStats!
  }

  type Task {
    id: ID!
    title: String!
    description: String
    status: TaskStatus!
    priority: TaskPriority!
    dueDate: Date
    completedAt: Date
    tags: [String!]
    estimatedHours: Int!
    actualHours: Int!
    createdAt: Date!
    updatedAt: Date!
    userId: ID!
    user: User!
    isOverdue: Boolean!
    progress: Int!
  }

  type TaskStats {
    total: Int!
    todo: Int!
    inProgress: Int!
    done: Int!
    cancelled: Int!
    overdue: Int!
  }

  type PaginationInfo {
    page: Int!
    limit: Int!
    total: Int!
    totalPages: Int!
    hasNext: Boolean!
    hasPrev: Boolean!
  }

  type TaskConnection {
    tasks: [Task!]!
    pagination: PaginationInfo!
  }

  input CreateTaskInput {
    title: String!
    description: String
    priority: TaskPriority = MEDIUM
    dueDate: Date
    tags: [String!]
    estimatedHours: Int = 0
  }

  input UpdateTaskInput {
    title: String
    description: String
    status: TaskStatus
    priority: TaskPriority
    dueDate: Date
    tags: [String!]
    estimatedHours: Int
    actualHours: Int
  }

  input TaskFilters {
    status: TaskStatus
    priority: TaskPriority
    tags: [String!]
    isOverdue: Boolean
    dueDateFrom: Date
    dueDateTo: Date
    search: String
  }

  input TaskSort {
    field: TaskSortField!
    direction: SortDirection!
  }

  enum TaskSortField {
    TITLE
    STATUS
    PRIORITY
    DUE_DATE
    CREATED_AT
    UPDATED_AT
  }

  enum SortDirection {
    ASC
    DESC
  }

  input PaginationInput {
    page: Int = 1
    limit: Int = 10
  }

  input CreateUserInput {
    name: String!
    email: String!
    password: String!
    role: UserRole = USER
  }

  input LoginInput {
    email: String!
    password: String!
  }

  type AuthPayload {
    token: String!
    user: User!
  }

  type Query {
    # User queries
    me: User
    users: [User!]!
    user(id: ID!): User

    # Task queries
    tasks(
      filters: TaskFilters
      sort: TaskSort
      pagination: PaginationInput
    ): TaskConnection!
    task(id: ID!): Task
    myTasks(
      filters: TaskFilters
      sort: TaskSort
      pagination: PaginationInput
    ): TaskConnection!
    overdueTasks: [Task!]!
    taskStats: TaskStats!
  }

  type Mutation {
    # Auth mutations
    register(input: CreateUserInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!

    # Task mutations
    createTask(input: CreateTaskInput!): Task!
    updateTask(id: ID!, input: UpdateTaskInput!): Task!
    deleteTask(id: ID!): Boolean!
    markTaskComplete(id: ID!): Task!
    markTaskInProgress(id: ID!): Task!
    assignTaskToUser(taskId: ID!, userId: ID!): Task!
  }

  type Subscription {
    taskCreated: Task!
    taskUpdated: Task!
    taskDeleted: ID!
    taskStatusChanged: Task!
  }
`;

module.exports = { typeDefs };
