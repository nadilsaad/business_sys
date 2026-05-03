import express from 'express';
import Sale from '../models/Sale.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const sales = await Sale.find().sort({ createdAt: -1 });
    res.json(sales);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load sales' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { product, customer, qty, price, payment, status } = req.body;
    const total = qty * price;
    const profit = Math.round(total * 0.3);
    const time = new Date().toLocaleTimeString('sw', { hour: '2-digit', minute: '2-digit' });
    const sale = await Sale.create({ product, customer, qty, price, total, profit, payment, status, time });
    res.status(201).json(sale);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save sale' });
  }
});

export default router;
