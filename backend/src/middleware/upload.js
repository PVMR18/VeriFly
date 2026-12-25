// Photo upload ke liye multer: sirf image, zyada se zyada 3 MB.
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 3 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true);
    const err = new Error('Sirf JPG, PNG ya WebP photo upload karo.');
    err.statusCode = 400;
    cb(err);
  }
});

module.exports = upload;
