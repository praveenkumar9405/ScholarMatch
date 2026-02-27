const jwt = require('jsonwebtoken');
const db = require('../config/db');

module.exports = async (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header || !header.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Please login to continue'
            });
        }

        const token = header.split(' ')[1];
        const decoded = jwt.verify(
            token, process.env.JWT_SECRET
        );

        const [users] = await db.query(
            'SELECT id, name, email, role FROM users WHERE id = ?',
            [decoded.id]
        );

        if (!users.length) {
            return res.status(401).json({
                success: false,
                message: 'Account not found'
            });
        }

        req.user = users[0];

        if (req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Admin access required'
            });
        }

        next();

    } catch (err) {
        return res.status(401).json({
            success: false,
            message: 'Session expired. Please login again.'
        });
    }
};
