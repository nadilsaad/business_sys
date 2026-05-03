import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  cat: { type: String, default: 'Other' },
  buy: { type: Number, required: true, default: 0 },
  sell: { type: Number, required: true, default: 0 },
  qty: { type: Number, required: true, default: 0 },
  min: { type: Number, required: true, default: 5 }
}, { timestamps: true });

const Product = mongoose.models.Product || mongoose.model('Product', productSchema);
export default Product;
