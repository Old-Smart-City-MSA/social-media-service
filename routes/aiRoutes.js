const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

router.post('/generate_post', aiController.generatePost);

module.exports = router;
