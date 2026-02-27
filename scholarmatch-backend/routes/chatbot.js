const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const auth = require('../middleware/auth');
const chatbotController = require('../controllers/chatbotController');

router.post('/message', auth, [
    body('message').notEmpty().withMessage('Message cannot be empty')
], validate, chatbotController.processMessage);

router.get('/history', auth, chatbotController.getHistory);
router.delete('/clear', auth, chatbotController.clearHistory);

module.exports = router;
