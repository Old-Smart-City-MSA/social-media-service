const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

router.get('/facebook/callback', authController.facebookCallback);
router.get('/instagram', authController.instagramAuth);
router.get('/instagram/callback', authController.instagramCallback);

module.exports = router;
