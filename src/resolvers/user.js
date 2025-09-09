const { User, Task } = require('../models');

const UserResolvers = {
  Query: {
    me: async (_, __, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }
      return context.user;
    },

    users: async (_, __, context) => {
      if (!context.user || context.user.role !== 'admin') {
        throw new Error('Admin access required');
      }
      return User.findAll({ include: ['tasks'] });
    },

    user: async (_, { id }, context) => {
      if (!context.user || context.user.role !== 'admin') {
        throw new Error('Admin access required');
      }
      return User.findByPk(id, { include: ['tasks'] });
    },
  },

  User: {
    tasks: async (user, _, context) => {
      return Task.findAll({ where: { userId: user.id } });
    },

    taskStats: async (user, _, context) => {
      const tasks = await Task.findAll({ where: { userId: user.id } });

      const stats = {
        total: tasks.length,
        todo: tasks.filter(t => t.status === 'todo').length,
        inProgress: tasks.filter(t => t.status === 'in_progress').length,
        done: tasks.filter(t => t.status === 'done').length,
        cancelled: tasks.filter(t => t.status === 'cancelled').length,
        overdue: tasks.filter(t => t.isOverdue()).length,
      };

      return stats;
    },
  },
};

module.exports = { UserResolvers };
