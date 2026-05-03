import mongoose from 'mongoose';

const saleSchema = new mongoose.Schema({
  product: { type: String, required: true },
  customer: { type: String, default: 'Mteja' },
  qty: { type: Number, required: true, default: 1 },
  price: { type: Number, required: true, default: 0 },
  total: { type: Number, required: true, default: 0 },
  profit: { type: Number, required: true, default: 0 },
  time: { type: String, required: true },
  status: { type: String, enum: ['paid', 'pending'], default: 'paid' },
  payment: { type: String, default: 'Cash' }
}, { timestamps: true });

const Sale = mongoose.models.Sale || mongoose.model('Sale', saleSchema);
export default Sale;
