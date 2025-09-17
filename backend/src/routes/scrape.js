const express = require('express');
const router = express.Router();
const scrapeController = require('../controllers/scrapeController');

// Admin routes for scraping
router.post('/jobs', scrapeController.scrapeJobs);

module.exports = router;