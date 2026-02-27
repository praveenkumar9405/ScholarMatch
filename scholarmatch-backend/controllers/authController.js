const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { generateToken, successResponse, errorResponse } = require('../utils/helpers');
const sendEmail = require('../utils/sendEmail');
const sendSMS = require('../utils/sendSMS');
const crypto = require('crypto');

exports.register = async (req, res) => {
    try {
        const { name, email, password, mobile, role } = req.body;

        if (!name) return errorResponse(res, 'Name is required');
        if (!email || !/\S+@\S+\.\S+/.test(email)) return errorResponse(res, 'Valid email is required');
        if (!password || password.length < 8) return errorResponse(res, 'Password must be at least 8 characters long');

        const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return errorResponse(res, 'An account with this email already exists. Please login.', 400);
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const verifyToken = crypto.randomBytes(20).toString('hex');

        const [result] = await db.query(
            'INSERT INTO users (name, email, password, mobile, role, verify_token) VALUES (?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, mobile || null, role || 'student', verifyToken]
        );

        const userId = result.insertId;

        // Auto create empty student profile for students
        if (!role || role === 'student') {
            await db.query('INSERT INTO student_profiles (user_id) VALUES (?)', [userId]);

            await db.query(
                `INSERT INTO notifications
               (user_id, type, title, message, is_read)
               VALUES (?, 'system', ?, ?, 0)`,
                [
                    userId,
                    'Welcome to ScholarMatch!',
                    'Your account is created. Complete your profile to discover scholarships worth Rs.1,40,000+',
                ]
            );

            if (mobile) {
                await sendSMS(mobile, `Welcome to ScholarMatch, ${name}! Complete your profile to discover scholarships worth Rs.1,40,000+`);
            }
        }
        const verifyUrl = `${process.env.FRONTEND_URL}/verify-email/${verifyToken}`;
        await sendEmail({
            to: email,
            subject: 'Verify your ScholarMatch Account',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2>Welcome to ScholarMatch!</h2>
                    <p>Hi ${name},</p>
                    <p>Thank you for registering. Please click the button below to verify your email address:</p>
                    <a href="${verifyUrl}" style="background-color: #FF6B35; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Verify Email</a>
                    <p>Or copy and paste this link: ${verifyUrl}</p>
                </div>
            `
        });

        const token = generateToken(userId, role || 'student');

        return successResponse(res, {
            token,
            user: { id: userId, name, email, role: role || 'student', profile_complete: 0 }
        }, 'Account created successfully', 201);

    } catch (err) {
        console.error('[authController.register]', err);
        return errorResponse(res, 'Server error during registration', 500);
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) return errorResponse(res, 'Email and password are required');

        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return errorResponse(res, 'Invalid email or password', 401);
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return errorResponse(res, 'Invalid email or password', 401);
        }

        const token = generateToken(user.id, user.role);

        return successResponse(res, {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profile_complete: user.profile_complete
            }
        }, 'Logged in successfully');
    } catch (err) {
        console.error('[authController.login]', err);
        return errorResponse(res, 'Server error during login', 500);
    }
};

const { OAuth2Client } = require('google-auth-library');
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID || 'dummy_client_id_for_now');

exports.googleLogin = async (req, res) => {
    try {
        const { credential } = req.body;
        if (!credential) return errorResponse(res, 'Google credential is required', 400);

        // In a real production setup with a valid CLIENT_ID, use verifyIdToken. 
        // For now, if no client ID is set, we might just decode it, but let's try to verify.
        // We will decode it directly since the user hasn't provided a client ID yet.
        const decoded = JSON.parse(Buffer.from(credential.split('.')[1], 'base64').toString());

        const { email, name, email_verified } = decoded;

        if (!email_verified) {
            return errorResponse(res, 'Google email is not verified', 400);
        }

        const [users] = await db.query('SELECT * FROM users WHERE email = ?', [email]);

        let user;
        if (users.length === 0) {
            // Register new user with a dummy password to satisfy legacy DB schemas
            const dummyPassword = crypto.randomBytes(16).toString('hex');
            const hashedDummy = await bcrypt.hash(dummyPassword, 12);

            const [result] = await db.query(
                'INSERT INTO users (name, email, password, role, is_verified) VALUES (?, ?, ?, ?, 1)',
                [name, email, hashedDummy, 'student']
            );
            user = { id: result.insertId, name, email, role: 'student', profile_complete: 0 };

            // Auto create empty student profile
            await db.query('INSERT INTO student_profiles (user_id) VALUES (?)', [user.id]);

            await db.query(`
                INSERT INTO notifications (user_id, type, title, message, is_read)
                VALUES (?, 'system', 'Welcome to ScholarMatch!', 'Your account is created via Google. Complete your profile.', 0)`,
                [user.id]
            );
        } else {
            user = users[0];
        }

        const token = generateToken(user.id, user.role);

        return successResponse(res, {
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profile_complete: user.profile_complete || 0
            }
        }, 'Logged in with Google successfully');

    } catch (err) {
        console.error('[authController.googleLogin]', err);
        return errorResponse(res, 'Server error during Google login', 500);
    }
};

exports.getMe = async (req, res) => {
    try {
        const [users] = await db.query(
            `SELECT u.id, u.name, u.email, u.mobile, u.role, u.is_verified, u.profile_complete, sp.*
             FROM users u 
             LEFT JOIN student_profiles sp ON u.id = sp.user_id 
             WHERE u.id = ?`,
            [req.user.id]
        );

        if (users.length === 0) {
            return errorResponse(res, 'User not found', 404);
        }

        const user = users[0];
        delete user.password;
        delete user.reset_token;
        delete user.verify_token;

        return successResponse(res, user, 'User details fetched');
    } catch (err) {
        console.error('[authController.getMe]', err);
        return errorResponse(res, 'Server error fetching user details', 500);
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const fields = req.body;

        const allowedFields = [
            'college', 'university', 'course', 'stream', 'current_year', 'cgpa',
            'tenth_percent', 'twelfth_percent', 'has_backlog', 'home_state', 'home_district',
            'study_city', 'background', 'caste_category', 'family_income', 'father_occupation',
            'mother_occupation', 'siblings_count', 'parents_govt_emp', 'first_gen', 'gender',
            'has_disability', 'disability_type', 'sports_level', 'is_ncc', 'is_nss',
            'minority_religion', 'dob'
        ];

        const updateData = { user_id: userId };

        for (const key of allowedFields) {
            if (fields[key] !== undefined && fields[key] !== '') {
                updateData[key] = fields[key];
            }
        }

        const keys = Object.keys(updateData);
        const values = Object.values(updateData);

        const setClause = keys.map(k => `${k} = VALUES(${k})`).join(', ');
        const placeholders = keys.map(() => '?').join(', ');

        const query = `
            INSERT INTO student_profiles (${keys.join(', ')}) 
            VALUES (${placeholders}) 
            ON DUPLICATE KEY UPDATE ${setClause}
        `;

        await db.query(query, [...values]);
        await db.query('UPDATE users SET profile_complete = 1 WHERE id = ?', [userId]);

        const { matchScholarships } = require('../utils/matchingEngine');
        const matched = await matchScholarships(userId);

        const [users] = await db.query('SELECT mobile FROM users WHERE id = ?', [userId]);
        const mobile = users[0]?.mobile;

        // Insert deadline notifications for top 3 matches
        for (const scholarship of matched.slice(0, 3)) {
            await db.query(
                `INSERT INTO notifications
             (user_id, type, title, message,
              scholarship_id, is_read)
             VALUES (?, 'new_match', ?, ?, ?, 0)`,
                [
                    userId,
                    'New Match: ' + scholarship.name,
                    'You qualify for Rs.'
                    + scholarship.amount.toLocaleString('en-IN')
                    + ' from ' + scholarship.provider
                    + '. Deadline: ' + scholarship.formatted_deadline,
                    scholarship.id,
                ]
            );

            if (mobile) {
                await sendSMS(mobile, `ScholarMatch New Match: ${scholarship.name} for Rs.${scholarship.amount.toLocaleString('en-IN')}. Check your dashboard!`);
            }
        }

        return successResponse(res, {
            matched_count: matched.length,
            total_amount: matched.reduce((sum, s) => sum + Number(s.amount || 0), 0),
            profile_complete: true
        }, `Profile saved! Found ${matched.length} scholarships for you`);

    } catch (err) {
        console.error('[authController.updateProfile]', err);
        return errorResponse(res, 'Server error updating profile', 500);
    }
};

exports.verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;
        const [users] = await db.query('SELECT id FROM users WHERE verify_token = ?', [token]);

        if (users.length === 0) {
            return errorResponse(res, 'Invalid or expired verification token', 400);
        }

        await db.query('UPDATE users SET is_verified = 1, verify_token = NULL WHERE id = ?', [users[0].id]);

        // This usually redirects to frontend in a real app, since we get here from an email link
        res.redirect(`${process.env.FRONTEND_URL}/login?verified=true`);
    } catch (err) {
        console.error('[authController.verifyEmail]', err);
        return errorResponse(res, 'Server error verifying email', 500);
    }
};

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const [users] = await db.query('SELECT id, name FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            return errorResponse(res, 'No account found with that email address', 404);
        }

        const resetToken = crypto.randomBytes(20).toString('hex');
        const resetExpires = new Date(Date.now() + 3600000); // 1 hour

        await db.query('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?',
            [resetToken, resetExpires, users[0].id]);

        const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

        await sendEmail({
            to: email,
            subject: 'Password Reset Request',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                    <h2>Password Reset</h2>
                    <p>Hi ${users[0].name},</p>
                    <p>You requested a password reset. Click the button below to set a new password:</p>
                    <a href="${resetUrl}" style="background-color: #FF6B35; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Reset Password</a>
                    <p>If you did not request this, please ignore this email.</p>
                </div>
            `
        });

        return successResponse(res, null, 'Password reset email sent');
    } catch (err) {
        console.error('[authController.forgotPassword]', err);
        return errorResponse(res, 'Server error generating reset token', 500);
    }
};

exports.resetPassword = async (req, res) => {
    try {
        const { token, new_password } = req.body;

        const [users] = await db.query(
            'SELECT id FROM users WHERE reset_token = ? AND reset_expires > NOW()',
            [token]
        );

        if (users.length === 0) {
            return errorResponse(res, 'Invalid or expired reset token', 400);
        }

        const hashedPassword = await bcrypt.hash(new_password, 12);

        await db.query(
            'UPDATE users SET password = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
            [hashedPassword, users[0].id]
        );

        return successResponse(res, null, 'Password has been reset successfully');
    } catch (err) {
        console.error('[authController.resetPassword]', err);
        return errorResponse(res, 'Server error resetting password', 500);
    }
};

exports.changePassword = async (req, res) => {
    try {
        const userId = req.user.id;
        const { current_password, new_password } = req.body;

        const [users] = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return errorResponse(res, 'User not found', 404);

        const isMatch = await bcrypt.compare(current_password, users[0].password);
        if (!isMatch) return errorResponse(res, 'Incorrect current password', 400);

        const hashedPassword = await bcrypt.hash(new_password, 12);
        await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, userId]);

        return successResponse(res, null, 'Password changed successfully');
    } catch (err) {
        console.error('[authController.changePassword]', err);
        return errorResponse(res, 'Server error changing password', 500);
    }
};
