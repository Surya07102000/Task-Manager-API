const { Op } = require('sequelize');
const { User, Task } = require('../models');

const TaskResolvers = {
  Query: {
    tasks: async (_, { filters, sort, pagination }, context) => {
      if (!context.user || context.user.role !== 'admin') {
        throw new Error('Admin access required');
      }

      return getTasksWithPagination(Task, filters, sort, pagination);
    },

    task: async (_, { id }, context) => {
      const task = await Task.findByPk(id, { include: ['user'] });

      if (!task) {
        throw new Error('Task not found');
      }

      // Check if user can access this task
      if (context.user?.role !== 'admin' && task.userId !== context.user?.id) {
        throw new Error('Access denied');
      }

      return task;
    },

    myTasks: async (_, { filters, sort, pagination }, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const userFilters = { ...filters, userId: context.user.id };
      return getTasksWithPagination(Task, userFilters, sort, pagination);
    },

    overdueTasks: async (_, __, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const tasks = await Task.findAll({
        where: { userId: context.user.id },
        include: ['user']
      });

      return tasks.filter(task => task.isOverdue());
    },

    taskStats: async (_, __, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const tasks = await Task.findAll({ where: { userId: context.user.id } });

      return {
        total: tasks.length,
        todo: tasks.filter(t => t.status === 'todo').length,
        inProgress: tasks.filter(t => t.status === 'in_progress').length,
        done: tasks.filter(t => t.status === 'done').length,
        cancelled: tasks.filter(t => t.status === 'cancelled').length,
        overdue: tasks.filter(t => t.isOverdue()).length,
      };
    },
  },

  Mutation: {
    createTask: async (_, { input }, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const task = await Task.create({
        ...input,
        userId: context.user.id,
      });

      // Publish subscription event
      context.pubsub.publish('TASK_CREATED', {
        taskCreated: task,
      });

      return task;
    },

    updateTask: async (_, { id, input }, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const task = await Task.findByPk(id);

      if (!task) {
        throw new Error('Task not found');
      }

      if (context.user.role !== 'admin' && task.userId !== context.user.id) {
        throw new Error('Access denied');
      }

      const oldStatus = task.status;
      await task.update(input);

      // Publish subscription events
      context.pubsub.publish('TASK_UPDATED', {
        taskUpdated: task,
      });

      if (oldStatus !== task.status) {
        context.pubsub.publish('TASK_STATUS_CHANGED', {
          taskStatusChanged: task,
        });
      }

      return task;
    },

    deleteTask: async (_, { id }, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const task = await Task.findByPk(id);

      if (!task) {
        throw new Error('Task not found');
      }

      if (context.user.role !== 'admin' && task.userId !== context.user.id) {
        throw new Error('Access denied');
      }

      await task.destroy();

      // Publish subscription event
      context.pubsub.publish('TASK_DELETED', {
        taskDeleted: id,
      });

      return true;
    },

    markTaskComplete: async (_, { id }, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const task = await Task.findByPk(id);

      if (!task) {
        throw new Error('Task not found');
      }

      if (context.user.role !== 'admin' && task.userId !== context.user.id) {
        throw new Error('Access denied');
      }

      task.markAsCompleted();
      await task.save();

      context.pubsub.publish('TASK_STATUS_CHANGED', {
        taskStatusChanged: task,
      });

      return task;
    },

    markTaskInProgress: async (_, { id }, context) => {
      if (!context.user) {
        throw new Error('Authentication required');
      }

      const task = await Task.findByPk(id);

      if (!task) {
        throw new Error('Task not found');
      }

      if (context.user.role !== 'admin' && task.userId !== context.user.id) {
        throw new Error('Access denied');
      }

      task.status = 'in_progress';
      await task.save();

      context.pubsub.publish('TASK_STATUS_CHANGED', {
        taskStatusChanged: task,
      });

      return task;
    },

    assignTaskToUser: async (_, { taskId, userId }, context) => {
      if (!context.user || context.user.role !== 'admin') {
        throw new Error('Admin access required');
      }

      const task = await Task.findByPk(taskId);
      const user = await User.findByPk(userId);

      if (!task) {
        throw new Error('Task not found');
      }

      if (!user) {
        throw new Error('User not found');
      }

      task.userId = userId;
      await task.save();

      context.pubsub.publish('TASK_UPDATED', {
        taskUpdated: task,
      });

      return task;
    },
  },

  Subscription: {
    taskCreated: {
      subscribe: (_, __, context) => {
        return context.pubsub.asyncIterator('TASK_CREATED');
      },
    },
    taskUpdated: {
      subscribe: (_, __, context) => {
        return context.pubsub.asyncIterator('TASK_UPDATED');
      },
    },
    taskDeleted: {
      subscribe: (_, __, context) => {
        return context.pubsub.asyncIterator('TASK_DELETED');
      },
    },
    taskStatusChanged: {
      subscribe: (_, __, context) => {
        return context.pubsub.asyncIterator('TASK_STATUS_CHANGED');
      },
    },
  },

  Task: {
    user: async (task, _, context) => {
      return User.findByPk(task.userId);
    },

    isOverdue: (task) => task.isOverdue(),
    progress: (task) => task.getProgress(),
  },
};

async function getTasksWithPagination(model, filters = {}, sort = {}, pagination = {}) {
  const page = pagination.page || 1;
  const limit = Math.min(pagination.limit || 10, 100);
  const offset = (page - 1) * limit;

  const where = {};

  // Apply filters
  if (filters.userId) {
    where.userId = filters.userId;
  }
  if (filters.status) {
    where.status = filters.status;
  }
  if (filters.priority) {
    where.priority = filters.priority;
  }
  if (filters.tags && filters.tags.length > 0) {
    where.tags = { [Op.contains]: filters.tags };
  }
  if (filters.search) {
    where[Op.or] = [
      { title: { [Op.iLike]: `%${filters.search}%` } },
      { description: { [Op.iLike]: `%${filters.search}%` } }
    ];
  }
  if (filters.dueDateFrom) {
    where.dueDate = { ...where.dueDate, [Op.gte]: filters.dueDateFrom };
  }
  if (filters.dueDateTo) {
    where.dueDate = { ...where.dueDate, [Op.lte]: filters.dueDateTo };
  }
  if (filters.isOverdue) {
    where.dueDate = { [Op.lt]: new Date() };
    where.status = { [Op.ne]: 'done' };
  }

  // Apply sorting
  let order = [['createdAt', 'DESC']];
  if (sort && sort.field && sort.direction) {
    const direction = sort.direction === 'ASC' ? 'ASC' : 'DESC';
    switch (sort.field) {
      case 'TITLE':
        order = [['title', direction]];
        break;
      case 'STATUS':
        order = [['status', direction]];
        break;
      case 'PRIORITY':
        order = [['priority', direction]];
        break;
      case 'DUE_DATE':
        order = [['dueDate', direction]];
        break;
      case 'CREATED_AT':
        order = [['createdAt', direction]];
        break;
      case 'UPDATED_AT':
        order = [['updatedAt', direction]];
        break;
    }
  }

  // Get total count
  const total = await model.count({ where });

  // Get tasks with pagination
  const tasks = await model.findAll({
    where,
    order,
    limit,
    offset,
    include: ['user']
  });

  const totalPages = Math.ceil(total / limit);

  return {
    tasks,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

module.exports = { TaskResolvers };
