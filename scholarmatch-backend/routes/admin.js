const express = require('express');
const router = express.Router();
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');
const adminController = require('../controllers/adminController');

router.use(auth);
router.use(adminAuth);

router.get('/stats', adminController.getStats);
router.get('/scholarships', adminController.getScholarships);
router.post('/scholarships', adminController.createScholarship);
router.put('/scholarships/:id', adminController.updateScholarship);
router.delete('/scholarships/:id', adminController.deleteScholarship);
router.get('/users', adminController.getUsers);
router.get('/fraud-reports', adminController.getFraudReports);

module.exports = router;
