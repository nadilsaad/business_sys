import mongoose from 'mongoose';

const debtorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, default: '' },
  amount: { type: Number, required: true, default: 0 },
  due: { type: String, required: true },
  note: { type: String, default: '' },
  initials: { type: String, default: '' }
}, { timestamps: true });

const Debtor = mongoose.models.Debtor || mongoose.model('Debtor', debtorSchema);
export default Debtor;
