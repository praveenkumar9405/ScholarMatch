const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const auth = require('../middleware/auth');
const authController = require('../controllers/authController');

router.use(authLimiter);

router.post('/register', [
    body('name').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
], validate, authController.register);

router.post('/login', [
    body('email').isEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
], validate, authController.login);

router.post('/google', authController.googleLogin);

router.get('/me', auth, authController.getMe);

router.put('/profile', auth, authController.updateProfile);

router.post('/forgot-password', [
    body('email').isEmail().withMessage('Valid email is required')
], validate, authController.forgotPassword);

router.post('/reset-password', [
    body('token').notEmpty().withMessage('Token is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], validate, authController.resetPassword);

router.get('/verify-email/:token', authController.verifyEmail);

router.post('/change-password', auth, [
    body('current_password').notEmpty().withMessage('Current password is required'),
    body('new_password').isLength({ min: 6 }).withMessage('New password must be at least 6 characters')
], validate, authController.changePassword);

// REGISTER
// POST http://localhost:5000/api/auth/register
// Body: {
//   "name": "Ravi Kumar",
//   "email": "ravi@college.edu",
//   "password": "Ravi@1234",
//   "mobile": "9876543210",
//   "role": "student"
// }

// LOGIN
// POST http://localhost:5000/api/auth/login
// Body: {
//   "email": "ravi@college.edu",
//   "password": "Ravi@1234"
// }

// UPDATE PROFILE
// PUT http://localhost:5000/api/auth/profile
// Headers: Authorization: Bearer <token>
// Body: { all student_profiles fields }

module.exports = router;
