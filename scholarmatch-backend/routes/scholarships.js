const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const scholarshipController = require('../controllers/scholarshipController');

router.get('/matched', auth, scholarshipController.getMatchedScholarships);
router.get('/search', auth, scholarshipController.searchScholarships);
router.get('/:id', auth, scholarshipController.getScholarshipById);

router.post('/:id/report-fraud', auth, [
    body('reason').notEmpty().withMessage('Reason is required')
], validate, scholarshipController.reportFraud);

// GET MATCHED SCHOLARSHIPS
// GET http://localhost:5000/api/scholarships/matched
// Headers: Authorization: Bearer <token>
// Query: ?category=Govt&sort=deadline&page=1&limit=10

module.exports = router;
