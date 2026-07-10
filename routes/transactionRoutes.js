const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/authMiddleware');
const Transaction = require('../models/Transaction');

router.use(requireAuth);

// GET /api/transactions
router.get('/', async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.session.userId })
      .sort({ date: 1, createdAt: 1 });
    res.json(transactions);
  } catch (err) {
    res.status(500).json({ error: 'Could not load entries', details: err.message });
  }
});

// POST /api/transactions
router.post('/', async (req, res) => {
  try {
    const { date, type, amount, note, source } = req.body;

    if (!date || !type || amount === undefined) {
      return res.status(400).json({ error: 'Date, type, and amount are required' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ error: 'Type must be income or expense' });
    }
    const numericAmount = Number(amount);
    if (Number.isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({ error: 'Amount must be a positive number' });
    }
    let normalizedSource = null;
    if (source !== undefined && source !== null && source !== '') {
      if (!['daily', 'old'].includes(source)) {
        return res.status(400).json({ error: 'Source must be daily or old' });
      }
      normalizedSource = source;
    }

    const transaction = await Transaction.create({
      userId: req.session.userId,
      date: new Date(date),
      type,
      amount: numericAmount,
      note: (note || '').trim(),
      source: normalizedSource
    });

    res.status(201).json(transaction);
  } catch (err) {
    res.status(500).json({ error: 'Could not save entry', details: err.message });
  }
});

// DELETE /api/transactions/:id
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.session.userId
    });
    if (!deleted) return res.status(404).json({ error: 'Entry not found' });
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: 'Could not delete entry', details: err.message });
  }
});

module.exports = router;
