const express = require('express');
const router = express.Router();
const mediaController = require('../controllers/mediaController');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload_image', upload.single("file"), mediaController.uploadImage);
router.post('/upload_video', upload.single("video"), mediaController.uploadVideo);

module.exports = router;
