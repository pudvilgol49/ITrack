const mongoose = require('mongoose');

const ipoSchema = new mongoose.Schema({
  id: { type: String, unique: true },
  name: { type: String, required: true },
  sector: { type: String },
  sectorKey: { type: String },
  type: { type: String, enum: ['mainboard', 'sme'] },
  exchange: { type: String, enum: ['nse', 'bse'] },
  status: { type: String, enum: ['open', 'listed', 'upcoming'], required: true },
  
  // Specific to Open/Upcoming
  priceRange: { type: String },
  lotSize: { type: String },
  gmp: { type: Number },
  gmpPct: { type: Number },
  subscriptionDates: { type: String },
  issueSize: { type: String },
  minInvestment: { type: String },
  desc: { type: String },
  
  // Specific to Listed
  listDate: { type: String },
  offerPrice: { type: Number },
  listPrice: { type: Number },
  gain: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Ipo', ipoSchema);
