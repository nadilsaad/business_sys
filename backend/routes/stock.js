import express from 'express';
import Product from '../models/Product.js';
const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ name: 1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load products' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, cat, qty, buy, sell, min } = req.body;
    const product = await Product.create({ name, cat, qty, buy, sell, min });
    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: 'Failed to save product' });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { qty, type } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    if (type === 'reduce') product.qty = Math.max(0, product.qty - qty);
    else if (type === 'correct') product.qty = qty;
    else product.qty += qty;
    await product.save();
    res.json(product);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update product' });
  }
});

export default router;
