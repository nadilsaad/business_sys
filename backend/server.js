import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import salesRoutes from './routes/sales.js';
import expensesRoutes from './routes/expenses.js';
import stockRoutes from './routes/stock.js';
import debtorsRoutes from './routes/debtors.js';
import Sale from './models/Sale.js';
import Expense from './models/Expense.js';
import Product from './models/Product.js';
import Debtor from './models/Debtor.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

connectDB();

app.use('/api/sales', salesRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/debtors', debtorsRoutes);

app.get('/api/dashboard', async (req, res) => {
  try {
    const [sales, expenses, stock, debtors] = await Promise.all([
      Sale.find().sort({ createdAt: -1 }),
      Expense.find().sort({ createdAt: -1 }),
      Product.find().sort({ name: 1 }),
      Debtor.find().sort({ createdAt: -1 })
    ]);

    const totalSales = sales.reduce((sum, item) => sum + item.total, 0);
    const totalExpenses = expenses.reduce((sum, item) => sum + item.amount, 0);
    const totalProfit = totalSales - totalExpenses;
    const totalValue = stock.reduce((sum, item) => sum + item.buy * item.qty, 0);
    const totalDebt = debtors.reduce((sum, item) => sum + item.amount, 0);

    res.json({
      totals: { totalSales, totalExpenses, totalProfit, totalValue, totalDebt },
      sales: sales.slice(0, 6),
      expenses: expenses.slice(0, 6),
      stock: stock.slice(0, 8),
      debtors: debtors.slice(0, 6)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Unable to load dashboard data' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));
