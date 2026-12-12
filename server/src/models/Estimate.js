import mongoose from 'mongoose';

const estimateSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  community: { type: String, default: 'Green Community' },
  location: { type: String, default: 'Bengaluru' },
  monthlyBill: { type: Number, required: true, min: 0 },
  monthlyUnits: { type: Number, required: true, min: 0 },
  roofArea: { type: Number, required: true, min: 0 },
  tariff: { type: Number, required: true, min: 0 },
  systemKw: Number,
  generationMonthly: Number,
  monthlySavings: Number,
  yearlySavings: Number,
  installationCost: Number,
  subsidy: Number,
  paybackYears: Number,
  co2AvoidedMonthly: Number,
  isDemo: { type: Boolean, default: false }
}, { timestamps: true });

export default mongoose.model('Estimate', estimateSchema);
