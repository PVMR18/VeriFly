// Blacklist / watchlist entry. Is number wala document turant fail hoga.
const mongoose = require('mongoose');

const blacklistEntrySchema = new mongoose.Schema({
  documentNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
  fullName:       { type: String, default: '' },
  reason:         { type: String, default: 'Blacklist entry' },
  active:         { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('BlacklistEntry', blacklistEntrySchema);
