// Kisi record ki face photo Cloudinary par upload karke database se jodne ke liye:
//   npm run photo -- Z4829103 "C:\path\to\face.jpg"
// Ye command hai, web address nahi: jo photo badal sakta hai wo us person ban sakta hai.
const dns = require('dns');
dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const { uploadPhotoToRecord } = require('../src/services/uploadService');

(async () => {
  const number = process.argv[2];
  const file = process.argv[3];
  if (!number || !file) {
    console.error('Use karo: npm run photo -- DOCUMENT_NUMBER path/to/photo.jpg');
    console.error('Example:  npm run photo -- Z4829103 face.jpg');
    process.exit(1);
  }
  const filePath = path.resolve(process.env.INIT_CWD || '.', file);
  if (!fs.existsSync(filePath)) {
    console.error('Photo file nahi mili:', filePath);
    process.exit(1);
  }
  const buf = fs.readFileSync(filePath);
  const isJpeg = buf[0] === 0xFF && buf[1] === 0xD8;
  const isPng = buf[0] === 0x89 && buf[1] === 0x50;
  if (!isJpeg && !isPng) {
    console.error('Photo JPEG ya PNG honi chahiye.');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/netra',
    { serverSelectionTimeoutMS: 8000 });
  try {
    const out = await uploadPhotoToRecord(number, buf);
    console.log('Photo save ho gayi record ' + out.documentNumber + ' ke liye.');
    console.log('Cloudinary link:', out.photoUrl);
  } finally {
    await mongoose.disconnect();
  }
})().catch((err) => {
  console.error('Photo upload fail:', err.message);
  process.exit(1);
});
