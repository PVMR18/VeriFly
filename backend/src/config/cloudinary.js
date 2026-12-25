// Cloudinary setup (optional).
// .env me teeno values hongi tabhi photo upload Cloudinary par jayega.
// Values na hon to app bina Cloudinary ke bhi chalega (demo photos local hain).
const cloudinary = require('cloudinary').v2;

const isCloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME &&
          process.env.CLOUDINARY_API_KEY &&
          process.env.CLOUDINARY_API_SECRET);

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });
}

module.exports = { cloudinary, isCloudinaryConfigured };
