const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Task = sequelize.define('Task', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    status: { type: DataTypes.ENUM('todo', 'in_progress', 'done'), defaultValue: 'todo' },
    priority: { type: DataTypes.ENUM('low','medium','high'), defaultValue: 'medium' }, // used in v2
    dueDate: { type: DataTypes.DATE, allowNull: true }
  }, {
    tableName: 'tasks'
  });

  return Task;
};
