const { UserResolvers } = require('./user');
const { TaskResolvers } = require('./task');
const { AuthResolvers } = require('./auth');
const { scalars } = require('../graphql/scalars');

const resolvers = {
  ...scalars,
  Query: {
    ...UserResolvers.Query,
    ...TaskResolvers.Query,
  },
  Mutation: {
    ...AuthResolvers.Mutation,
    ...TaskResolvers.Mutation,
  },
  Subscription: {
    ...TaskResolvers.Subscription,
  },
  User: UserResolvers.User,
  Task: TaskResolvers.Task,
};

module.exports = { resolvers };
