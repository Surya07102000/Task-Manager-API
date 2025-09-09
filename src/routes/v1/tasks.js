const express = require('express');
const router = express.Router();
const { Task } = require('../../models');
const auth = require('../../middleware/auth');
const { validate, body } = require('../../utils/validators');

// Create
router.post('/', auth, validate([ body('title').notEmpty() ]), async (req, res) => {
  const io = req.app.get('io');
  try {
    const task = await Task.create({ ...req.body, userId: req.user.id });
    // notify via websocket
    if (io) io.emit('taskCreated', { id: task.id, title: task.title });
    res.status(201).json(task);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Read list with pagination/filter
router.get('/', auth, async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = Math.min(parseInt(req.query.limit) || 10, 100);
  const offset = (page - 1) * limit;
  const where = { userId: req.user.id };
  if (req.query.status) where.status = req.query.status;
  const { rows, count } = await Task.findAndCountAll({ where, order: [['createdAt','DESC']], limit, offset });
  res.json({ data: rows, meta: { count, page, limit } });
});

// Get single
router.get('/:id', auth, async (req, res) => {
  const task = await Task.findByPk(req.params.id);
  if (!task || task.userId !== req.user.id) return res.status(404).json({ message: 'Not found' });
  res.json(task);
});

// Update
router.put('/:id', auth, async (req, res) => {
  const task = await Task.findByPk(req.params.id);
  if (!task || task.userId !== req.user.id) return res.status(404).json({ message: 'Not found' });
  await task.update(req.body);
  res.json(task);
});

// Delete
router.delete('/:id', auth, async (req, res) => {
  const task = await Task.findByPk(req.params.id);
  if (!task || task.userId !== req.user.id) return res.status(404).json({ message: 'Not found' });
  await task.destroy();
  res.json({ message: 'Deleted' });
});

module.exports = router;
