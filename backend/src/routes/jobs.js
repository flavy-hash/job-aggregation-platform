const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');

// Public routes
router.get('/', jobController.getJobs);
router.get('/categories', jobController.getCategories);
router.get('/category/:categorySlug', jobController.getJobsByCategory);
router.get('/linkedin', jobController.getLinkedInJobs);
router.get('/indeed', jobController.getIndeedJobs);
router.get('/indeed/company/:company', jobController.getIndeedCompanyJobs);
router.get('/:id', jobController.getJobById);

module.exports = router;