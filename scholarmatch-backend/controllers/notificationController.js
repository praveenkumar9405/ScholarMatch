const db = require('../config/db');
const { successResponse, errorResponse } = require('../utils/helpers');

exports.getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;
        const { type, is_read, page = 1, limit = 20 } = req.query;
        const offset = (page - 1) * limit;

        let query = `
      SELECT
        n.*,
        s.name    AS scholarship_name,
        s.amount  AS scholarship_amount,
        s.deadline AS scholarship_deadline
      FROM notifications n
      LEFT JOIN scholarships s
        ON n.scholarship_id = s.id
      WHERE n.user_id = ?
    `;

        const params = [userId];

        if (type && type !== 'all') {
            query += ' AND n.type = ?';
            params.push(type);
        }

        if (is_read !== undefined && is_read !== '') {
            query += ' AND n.is_read = ?';
            params.push(is_read === 'false' ? 0 : 1);
        }

        query += ` ORDER BY n.created_at DESC
               LIMIT ? OFFSET ?`;
        params.push(Number(limit), Number(offset));

        const [notifications] = await db.query(
            query, params
        );

        const [[{ total }]] = await db.query(
            `SELECT COUNT(*) as total
       FROM notifications
       WHERE user_id = ?`,
            [userId]
        );

        return successResponse(res, {
            items: notifications,
            total,
            page: Number(page),
            pages: Math.ceil(total / limit),
        }, 'Notifications fetched');

    } catch (err) {
        console.error('Get notifications error:', err);
        return errorResponse(
            res, 'Could not fetch notifications', 500
        );
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND is_read = 0', [req.user.id]);
        return successResponse(res, { count: rows[0].count }, 'Unread count fetched');
    } catch (err) {
        console.error('[notificationController.getUnreadCount]', err);
        return errorResponse(res, 'Server error', 500);
    }
};

exports.markAllAsRead = async (req, res) => {
    try {
        const [result] = await db.query('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [req.user.id]);
        return successResponse(res, { updated: result.affectedRows }, 'All notifications marked as read');
    } catch (err) {
        console.error('[notificationController.markAllRead]', err);
        return errorResponse(res, 'Server error', 500);
    }
};

exports.markAsRead = async (req, res) => {
    try {
        await db.query('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        return successResponse(res, null, 'Marked as read');
    } catch (err) {
        return errorResponse(res, 'Server error', 500);
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        await db.query('DELETE FROM notifications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        return successResponse(res, null, 'Notification deleted');
    } catch (err) {
        return errorResponse(res, 'Server error', 500);
    }
};
