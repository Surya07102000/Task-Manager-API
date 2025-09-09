const express = require('express');
const router = express.Router();
const { Task } = require('../../models');
const auth = require('../../middleware/auth');
const { validate, body } = require('../../utils/validators');

// v2 Create supports 'priority' and 'dueDate'
router.post('/', auth, validate([ body('title').notEmpty(), body('priority').optional().isIn(['low','medium','high']) ]), async (req, res) => {
  try {
    const task = await Task.create({ ...req.body, userId: req.user.id });
    const io = req.app.get('io');
    if (io) io.emit('taskCreated', { id: task.id, title: task.title, priority: task.priority });
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// v2: list includes ordering by priority (example change)
router.get('/', auth, async (req, res) => {
  const tasks = await Task.findAll({ where: { userId: req.user.id }, order: [['priority','DESC'], ['createdAt','DESC']] });
  res.json(tasks);
});

module.exports = router;
