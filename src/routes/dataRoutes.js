const express = require('express');
const router = express.Router();
const dataController = require('../controllers/dataController');

// API synchronization routes
router.post('/sync/c003', dataController.syncC003);
router.post('/sync/i0040', dataController.syncI0040);

// Excel spreadsheet import routes
router.post('/import/c003', dataController.importC003);
router.post('/import/i0040', dataController.importI0040);
router.post('/import/matching-result', dataController.importMatchingResult);
router.post('/import/all', dataController.importAll);

// Normalized DB data matching execution route
router.post('/match', dataController.runMatch);

module.exports = router;
