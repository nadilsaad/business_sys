import express from 'express';
import Debtor from '../models/Debtor.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const debtors = await Debtor.find().sort({ createdAt: -1 });
    res.json(debtors);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load debtors' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, phone, amount, due, note } = req.body;
    const initials = name.split(' ').map(part => part[0]).join('').toUpperCase().slice(0, 2);
    const debtor = await Debtor.create({ name, phone, amount, due, note, initials });
    res.status(201).json(debtor);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save debtor' });
  }
});

export default router;
