// Mock government database ka record.
// Asli government API student project ke liye available nahi hai,
// isliye demo ke nakli (fictional) records MongoDB me rakhe jate hain (seed.js se).
const mongoose = require('mongoose');

const governmentRecordSchema = new mongoose.Schema({
  personId:       { type: String, required: true, index: true },   // ek insaan ke saare documents par same
  documentType:   { type: String, required: true, enum: ['passport', 'visa', 'national_id', 'resident_card', 'driving_license'] },
  documentNumber: { type: String, required: true, uppercase: true, trim: true },
  fullName:       { type: String, required: true },
  dateOfBirth:    { type: String, required: true },                // YYYY-MM-DD
  gender:         { type: String, default: '' },                   // Male / Female
  nationality:    { type: String, default: '' },                   // passport ke liye, jaise IND
  passportNumber: { type: String, default: '' },                   // visa kis passport se juda hai
  dateOfExpiry:   { type: String, default: '' },                   // YYYY-MM-DD
  status:         { type: String, required: true, enum: ['ACTIVE', 'EXPIRED', 'BLACKLISTED', 'REVOKED', 'LOST_STOLEN'] },
  photoUrl:       { type: String, default: '' },                   // database photo: local /sample-photos/... ya Cloudinary link
  source:         { type: String, enum: ['seed', 'scan-enrolled'], default: 'seed' } // seed = demo data; scan-enrolled = valid passport scan par accept hokar entry bani
}, { timestamps: true });

// Ek type + number ka sirf ek record hoga.
governmentRecordSchema.index({ documentType: 1, documentNumber: 1 }, { unique: true });

module.exports = mongoose.model('GovernmentRecord', governmentRecordSchema);
