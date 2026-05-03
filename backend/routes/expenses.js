import express from 'express';
import Expense from '../models/Expense.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ createdAt: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load expenses' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { desc, cat, amount, date } = req.body;
    const expense = await Expense.create({ desc, cat, amount, date });
    res.status(201).json(expense);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save expense' });
  }
});

export default router;
