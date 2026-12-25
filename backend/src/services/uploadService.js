// Photo Cloudinary par upload karke uska link database record me save karta hai.
// Cloudinary setup na ho to saaf error deta hai, app crash nahi hota.
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const GovernmentRecord = require('../models/GovernmentRecord');

async function uploadPhotoToRecord(documentNumber, fileBuffer) {
  if (!isCloudinaryConfigured()) {
    const err = new Error('Cloudinary setup nahi hai. backend/.env me CLOUDINARY_CLOUD_NAME, ' +
      'CLOUDINARY_API_KEY aur CLOUDINARY_API_SECRET bharo, phir backend restart karo. ' +
      'Tab tak demo photos local folder se chal rahi hain, isliye face match phir bhi hoga.');
    err.statusCode = 503;
    throw err;
  }
  const number = String(documentNumber || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!number) {
    const err = new Error('Document number zaroori hai, jaise Z4829103.');
    err.statusCode = 400;
    throw err;
  }
  const record = await GovernmentRecord.findOne({ documentNumber: number });
  if (!record) {
    const err = new Error('Number ' + number + ' ka record database me nahi mila. Pehle npm run seed chalao ya number check karo.');
    err.statusCode = 404;
    throw err;
  }
  const uploaded = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: 'checkpoint-faces', resource_type: 'image', transformation: [{ width: 800, height: 800, crop: 'limit' }] },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    stream.end(fileBuffer);
  });
  await GovernmentRecord.updateMany(
    { documentNumber: number },
    { $set: { photoUrl: uploaded.secure_url } }
  );
  return { documentNumber: number, photoUrl: uploaded.secure_url };
}

module.exports = { uploadPhotoToRecord };
