const DataLoader = require('dataloader');
const { User, Task } = require('../models');

// User DataLoader
const createUserLoader = () => {
  return new DataLoader(async (userIds) => {
    const users = await User.findAll({
      where: { id: userIds }
    });
    
    // Create a map for O(1) lookup
    const userMap = new Map();
    users.forEach(user => userMap.set(user.id, user));
    
    // Return users in the same order as requested IDs
    return userIds.map(id => userMap.get(id) || null);
  });
};

// Task DataLoader
const createTaskLoader = () => {
  return new DataLoader(async (userIds) => {
    const tasks = await Task.findAll({
      where: { userId: userIds },
      order: [['createdAt', 'DESC']]
    });
    
    // Group tasks by userId
    const taskMap = new Map();
    tasks.forEach(task => {
      if (!taskMap.has(task.userId)) {
        taskMap.set(task.userId, []);
      }
      taskMap.get(task.userId).push(task);
    });
    
    // Return tasks in the same order as requested user IDs
    return userIds.map(userId => taskMap.get(userId) || []);
  });
};

// Single Task DataLoader
const createSingleTaskLoader = () => {
  return new DataLoader(async (taskIds) => {
    const tasks = await Task.findAll({
      where: { id: taskIds }
    });
    
    // Create a map for O(1) lookup
    const taskMap = new Map();
    tasks.forEach(task => taskMap.set(task.id, task));
    
    // Return tasks in the same order as requested IDs
    return taskIds.map(id => taskMap.get(id) || null);
  });
};

const createDataLoaders = () => ({
  userLoader: createUserLoader(),
  taskLoader: createTaskLoader(),
  singleTaskLoader: createSingleTaskLoader(),
});

module.exports = { createDataLoaders };
