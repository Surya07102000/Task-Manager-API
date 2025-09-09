const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Task = sequelize.define('Task', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    title: { type: DataTypes.STRING, allowNull: false },
    description: { type: DataTypes.TEXT },
    status: { 
      type: DataTypes.ENUM('todo', 'in_progress', 'done', 'cancelled'), 
      defaultValue: 'todo' 
    },
    priority: { 
      type: DataTypes.ENUM('low', 'medium', 'high', 'urgent'), 
      defaultValue: 'medium' 
    },
    dueDate: { type: DataTypes.DATE, allowNull: true },
    completedAt: { type: DataTypes.DATE, allowNull: true },
    tags: { type: DataTypes.JSON, allowNull: true },
    estimatedHours: { type: DataTypes.INTEGER, defaultValue: 0 },
    actualHours: { type: DataTypes.INTEGER, defaultValue: 0 }
  }, {
    tableName: 'tasks'
  });

  // Helper methods
  Task.prototype.isOverdue = function() {
    if (!this.dueDate || this.status === 'done') {
      return false;
    }
    return new Date() > this.dueDate;
  };

  Task.prototype.getProgress = function() {
    switch (this.status) {
      case 'todo':
        return 0;
      case 'in_progress':
        return 50;
      case 'done':
        return 100;
      case 'cancelled':
        return 0;
      default:
        return 0;
    }
  };

  Task.prototype.markAsCompleted = function() {
    this.status = 'done';
    this.completedAt = new Date();
  };

  return Task;
};
