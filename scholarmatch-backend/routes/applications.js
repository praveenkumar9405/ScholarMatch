const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const applicationController = require('../controllers/applicationController');

router.get('/', auth, applicationController.getApplications);
router.get('/stats', auth, applicationController.getStats);

router.post('/', auth, [
    body('scholarship_id').notEmpty().withMessage('scholarship_id is required'),
], validate, applicationController.createApplication);

router.put('/:id', auth, applicationController.updateApplication);
router.delete('/:id', auth, applicationController.deleteApplication);

module.exports = router;
