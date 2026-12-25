// Har check ka audit record (kab, konsa document, result kya aaya).
const mongoose = require('mongoose');

const screeningSchema = new mongoose.Schema({
  checkpoint: { type: Object, default: {} },
  documents:  { type: Array, default: [] },
  verified:   { type: Boolean, default: false },
  message:    { type: String, default: '' },
  checks:     { type: Array, default: [] }
}, { timestamps: true });

module.exports = mongoose.model('Screening', screeningSchema);
