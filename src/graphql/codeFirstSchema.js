const { GraphQLObjectType, GraphQLString, GraphQLInt, GraphQLList, GraphQLSchema, GraphQLNonNull } = require('graphql');
const { Task, User } = require('../models');

// Define TaskType
const TaskType = new GraphQLObjectType({
  name: 'Task',
  fields: {
    id: { type: GraphQLInt },
    title: { type: GraphQLString },
    description: { type: GraphQLString },
    status: { type: GraphQLString },
    priority: { type: GraphQLString },
    dueDate: { type: GraphQLString },
    userId: { type: GraphQLInt }
  }
});

// RootQuery
const RootQuery = new GraphQLObjectType({
  name: 'RootQueryType',
  fields: {
    tasks: {
      type: new GraphQLList(TaskType),
      resolve: () => Task.findAll()
    },
    task: {
      type: TaskType,
      args: { id: { type: GraphQLInt } },
      resolve: (_, args) => Task.findByPk(args.id)
    }
  }
});

// Mutations
const Mutation = new GraphQLObjectType({
  name: 'Mutation',
  fields: {
    createTask: {
      type: TaskType,
      args: { title: { type: new GraphQLNonNull(GraphQLString) }, description: { type: GraphQLString } },
      resolve: async (_, { title, description }, { req }) => {
        if (!req.user) throw new Error('Unauthorized');
        return Task.create({ title, description, userId: req.user.id });
      }
    }
  }
});

const schema = new GraphQLSchema({ query: RootQuery, mutation: Mutation });
module.exports = schema;
