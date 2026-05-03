import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Sale from '../models/Sale.js';
import Expense from '../models/Expense.js';
import Product from '../models/Product.js';
import Debtor from '../models/Debtor.js';

dotenv.config();

const sales = [
  { product: 'Accessories', customer: 'Juma Hassan', qty: 2, price: 80000, total: 160000, profit: 40000, time: '10:30 AM', status: 'paid', payment: 'Cash' },
  { product: 'Power Bank', customer: 'Maria Ndege', qty: 1, price: 120000, total: 120000, profit: 30000, time: '09:15 AM', status: 'paid', payment: 'M-Pesa' },
  { product: 'Screen Guard', customer: 'Ahmed Ali', qty: 3, price: 15000, total: 45000, profit: 15000, time: '08:45 AM', status: 'paid', payment: 'Cash' },
  { product: 'Earphones', customer: 'Grace Tembo', qty: 1, price: 35000, total: 35000, profit: 10000, time: '08:00 AM', status: 'pending', payment: 'Credit' },
  { product: 'Changer', customer: 'Peter Mwita', qty: 2, price: 45000, total: 90000, profit: 20000, time: '07:30 AM', status: 'paid', payment: 'Tigo Pesa' },
  { product: 'Phone Case', customer: 'Rehema Juma', qty: 4, price: 25000, total: 100000, profit: 28000, time: '07:00 AM', status: 'paid', payment: 'Cash' }
];

const expenses = [
  { desc: 'Field Transportation', cat: 'Transportation', amount: 25000, by: 'Ali Mwangi', date: '2025-05-26' },
  { desc: 'Shop Electricity', cat: 'Electricity / Water', amount: 85000, by: 'Ali Mwangi', date: '2025-05-26' },
  { desc: 'Packing Materials', cat: 'Business Equipment', amount: 45000, by: 'Ali Mwangi', date: '2025-05-25' },
  { desc: 'Employee Meals', cat: 'Food', amount: 30000, by: 'Ali Mwangi', date: '2025-05-25' }
];

const products = [
  { name: 'Accessories', cat: 'Phone Accessories', buy: 40000, sell: 80000, qty: 45, min: 10 },
  { name: 'Changer', cat: 'Phone Accessories', buy: 20000, sell: 45000, qty: 3, min: 5 },
  { name: 'Screen Guard', cat: 'Accessories', buy: 5000, sell: 15000, qty: 7, min: 10 },
  { name: 'Earphones', cat: 'Accessories', buy: 15000, sell: 35000, qty: 5, min: 8 },
  { name: 'Power Bank', cat: 'Electronics', buy: 60000, sell: 120000, qty: 22, min: 5 },
  { name: 'Phone Case', cat: 'Accessories', buy: 8000, sell: 25000, qty: 38, min: 10 },
  { name: 'Protector', cat: 'Accessories', buy: 3000, sell: 10000, qty: 0, min: 5 },
  { name: 'USB Cable', cat: 'Accessories', buy: 8000, sell: 20000, qty: 18, min: 8 }
];

const debtors = [
  { name: 'Juma Hassan', phone: '+255 754 111 222', amount: 85000, due: '2025-06-01', note: 'Power Bank + Accessories', initials: 'JH' },
  { name: 'Maria Ndege', phone: '+255 712 333 444', amount: 120000, due: '2025-05-30', note: 'Mixed products', initials: 'MN' },
  { name: 'Peter Mwita', phone: '+255 765 555 666', amount: 45000, due: '2025-05-28', note: 'Screen Guards x3', initials: 'PM' },
  { name: 'Grace Tembo', phone: '+255 786 777 888', amount: 35000, due: '2025-06-05', note: 'Earphones', initials: 'GT' },
  { name: 'Omar Salim', phone: '+255 699 999 000', amount: 200000, due: '2025-05-25', note: 'Mixed products', initials: 'OS' }
];

const seed = async () => {
  try {
    await connectDB();
    await Promise.all([
      Sale.deleteMany(),
      Expense.deleteMany(),
      Product.deleteMany(),
      Debtor.deleteMany()
    ]);

    await Sale.create(sales);
    await Expense.create(expenses);
    await Product.create(products);
    await Debtor.create(debtors);

    console.log('Database seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
