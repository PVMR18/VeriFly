// API ke jawab. Har jawab me success + readable message hota hai.
const { isDBConnected } = require('../config/db');
const { isCloudinaryConfigured } = require('../config/cloudinary');
const GovernmentRecord = require('../models/GovernmentRecord');
const { verifyDocuments } = require('../services/verifyService');
const { uploadPhotoToRecord } = require('../services/uploadService');

// GET /api/health - backend aur database chal raha hai ya nahi
function health(req, res) {
  const db = isDBConnected();
  res.json({
    success: true,
    ok: true,
    message: db
      ? 'Backend chal raha hai aur MongoDB connected hai.'
      : 'Backend chal raha hai lekin MongoDB connected NAHI hai. .env ka MONGO_URI check karo.',
    database: db ? 'connected' : 'disconnected',
    cloudinary: isCloudinaryConfigured() ? 'configured' : 'not configured (demo photos local hain)'
  });
}

// POST /api/verify - document database se check karo
async function verify(req, res, next) {
  try {
    if (!req.body || !Array.isArray(req.body.documents)) {
      return res.status(400).json({
        success: false, verified: false,
        message: 'Documents ka data nahi aaya. Pehle document scan/upload karo, phir check karo.',
        checks: [{ state: 'fail', title: 'Request', detail: 'Documents ka data nahi aaya.' }]
      });
    }
    const result = await verifyDocuments(req.body);
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
}

// GET /api/demo-records - demo (nakli) records ki list, testing ke liye
async function demoRecords(req, res, next) {
  try {
    if (!isDBConnected()) {
      return res.status(503).json({
        success: false,
        message: 'Database connect nahi hai, isliye records nahi dikh sakte. Backend aur MONGO_URI check karo.'
      });
    }
    const records = await GovernmentRecord.find({})
      .select('personId documentType documentNumber fullName dateOfBirth gender nationality dateOfExpiry status photoUrl -_id')
      .sort({ personId: 1, documentType: 1 })
      .lean();
    res.json({
      success: true,
      message: records.length
        ? records.length + ' demo records mile. Ye sab nakli (fictional) hain, sirf testing ke liye.'
        : 'Database khali hai. Pehle backend folder me "npm run seed" chalao.',
      records
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/upload-photo - form-data: photo (file) + documentNumber
async function uploadPhoto(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Photo nahi aayi. Form me "photo" naam ki image file bhejo.'
      });
    }
    const out = await uploadPhotoToRecord(req.body.documentNumber, req.file.buffer);
    res.json({
      success: true,
      message: 'Photo Cloudinary par upload ho gayi aur record ' + out.documentNumber + ' se jud gayi.',
      ...out
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { health, verify, demoRecords, uploadPhoto };
