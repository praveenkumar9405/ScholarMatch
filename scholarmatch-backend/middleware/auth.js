const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { errorResponse } = require('../utils/helpers');

const auth = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
        token = req.cookies.token;
    }

    if (!token) {
        return errorResponse(res, 'Please login to continue', 401);
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const [users] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);

        if (users.length === 0) {
            return errorResponse(res, 'User no longer exists', 401);
        }

        req.user = users[0];
        next();
    } catch (err) {
        console.error('[auth middleware]', err.name);
        if (err.name === 'TokenExpiredError') {
            return errorResponse(res, 'Session expired. Please login', 401);
        }
        return errorResponse(res, 'Invalid token', 401);
    }
};

module.exports = auth;
