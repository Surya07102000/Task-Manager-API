const { makeExecutableSchema } = require('@graphql-tools/schema');
const { Task } = require('../models');

const typeDefs = `
  type Task {
    id: Int!
    title: String!
    description: String
    status: String
    priority: String
    dueDate: String
    userId: Int
  }

  type Query {
    tasks: [Task!]!
    task(id: Int!): Task
  }

  type Mutation {
    createTask(title: String!, description: String): Task!
  }
`;

const resolvers = {
  Query: {
    tasks: () => Task.findAll(),
    task: (_, { id }) => Task.findByPk(id)
  },
  Mutation: {
    createTask: async (_, { title, description }, { req }) => {
      if (!req.user) throw new Error('Unauthorized');
      return Task.create({ title, description, userId: req.user.id });
    }
  }
};

module.exports = makeExecutableSchema({ typeDefs, resolvers });
