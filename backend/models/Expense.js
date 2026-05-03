import mongoose from 'mongoose';

const expenseSchema = new mongoose.Schema({
  desc: { type: String, required: true },
  cat: { type: String, default: 'Other' },
  amount: { type: Number, required: true, default: 0 },
  by: { type: String, default: 'Ali Mwangi' },
  date: { type: String, required: true }
}, { timestamps: true });

const Expense = mongoose.models.Expense || mongoose.model('Expense', expenseSchema);
export default Expense;
