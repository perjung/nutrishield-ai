const express = require('express');
const router = express.Router();
const analyzeController = require('../controllers/analyzeController');

// Ad copywriting copy analysis route
router.post('/ad', analyzeController.analyzeAd);

module.exports = router;
