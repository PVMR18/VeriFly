// Saari API routes ek jagah.
const express = require('express');
const upload = require('../middleware/upload');
const { health, verify, demoRecords, uploadPhoto } = require('../controllers/apiController');

const router = express.Router();

router.get('/health', health);                       // backend + database status
router.post('/verify', verify);                      // document database se check
router.get('/demo-records', demoRecords);            // demo records ki list (testing)
router.post('/upload-photo', upload.single('photo'), uploadPhoto); // Cloudinary photo upload

module.exports = router;
