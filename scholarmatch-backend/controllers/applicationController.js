const db = require('../config/db');
const { successResponse, errorResponse } = require('../utils/helpers');

exports.getApplications = async (req, res) => {
    try {
        const userId = req.user.id;
        const { status } = req.query;

        let query = `
      SELECT
        a.id,
        a.status,
        a.applied_date,
        a.received_amount,
        a.received_date,
        a.notes,
        a.created_at,
        a.updated_at,
        s.id           AS scholarship_id,
        s.name         AS scholarship_name,
        s.provider,
        s.amount,
        s.deadline,
        s.category,
        s.apply_link
      FROM applications a
      JOIN scholarships s ON a.scholarship_id = s.id
      WHERE a.user_id = ?
    `;

        const params = [userId];

        if (status && status !== 'all') {
            query += ' AND a.status = ?';
            params.push(status);
        }

        query += ' ORDER BY a.updated_at DESC';

        const [applications] = await db.query(query, params);

        return successResponse(
            res,
            { items: applications, total: applications.length },
            'Applications fetched'
        );

    } catch (err) {
        console.error('Get applications error:', err);
        return errorResponse(
            res, 'Could not fetch applications', 500
        );
    }
};

exports.getStats = async (req, res) => {
    try {
        const [stats] = await db.query(`
            SELECT status, COUNT(*) as count, SUM(received_amount) as total_amount
            FROM applications
            WHERE user_id = ?
            GROUP BY status
        `, [req.user.id]);

        const result = {
            total_saved: 0,
            total_applied: 0,
            total_pending: 0,
            total_received: 0,
            total_rejected: 0,
            total_amount_received: 0,
            success_rate: 0
        };

        let processedTotal = 0; // sum of received + rejected + pending

        stats.forEach(s => {
            if (s.status === 'saved') result.total_saved = Number(s.count);
            if (s.status === 'applied') result.total_applied = Number(s.count);
            if (s.status === 'pending') result.total_pending = Number(s.count);
            if (s.status === 'received') {
                result.total_received = Number(s.count);
                result.total_amount_received = Number(s.total_amount || 0);
            }
            if (s.status === 'rejected') result.total_rejected = Number(s.count);

            if (['received', 'rejected', 'pending', 'applied'].includes(s.status)) {
                processedTotal += Number(s.count);
            }
        });

        // success rate: received / (received + rejected) * 100
        const decided = result.total_received + result.total_rejected;
        if (decided > 0) {
            result.success_rate = Math.round((result.total_received / decided) * 100);
        }

        return successResponse(res, result, 'Application stats fetched successfully');
    } catch (err) {
        console.error('[applicationController.getStats]', err);
        return errorResponse(res, 'Server error fetching stats', 500);
    }
};

exports.createApplication = async (req, res) => {
    try {
        const userId = req.user.id;
        const { scholarship_id, status, applied_date } = req.body;

        if (!scholarship_id) {
            return errorResponse(
                res, 'Scholarship ID is required', 400
            );
        }

        // Check if already exists
        const [existing] = await db.query(
            `SELECT id, status FROM applications
       WHERE user_id = ? AND scholarship_id = ?`,
            [userId, scholarship_id]
        );

        if (existing.length > 0) {
            // Update existing to new status
            await db.query(
                `UPDATE applications
         SET status = ?,
             applied_date = ?,
             updated_at = NOW()
         WHERE user_id = ? AND scholarship_id = ?`,
                [
                    status || existing[0].status,
                    applied_date || null,
                    userId,
                    scholarship_id,
                ]
            );
            const [updated] = await db.query(
                `SELECT a.*, s.name as scholarship_name,
                s.amount, s.deadline, s.provider
         FROM applications a
         JOIN scholarships s
           ON a.scholarship_id = s.id
         WHERE a.user_id = ?
           AND a.scholarship_id = ?`,
                [userId, scholarship_id]
            );
            return successResponse(
                res, updated[0], 'Application updated'
            );
        }

        // Create new application
        const [result] = await db.query(
            `INSERT INTO applications
       (user_id, scholarship_id, status, applied_date)
       VALUES (?, ?, ?, ?)`,
            [
                userId,
                scholarship_id,
                status || 'applied',
                applied_date || null,
            ]
        );

        const [newApp] = await db.query(
            `SELECT a.*, s.name as scholarship_name,
              s.amount, s.deadline, s.provider
       FROM applications a
       JOIN scholarships s ON a.scholarship_id = s.id
       WHERE a.id = ?`,
            [result.insertId]
        );

        return successResponse(
            res, newApp[0],
            'Application saved successfully', 201
        );

    } catch (err) {
        console.error('Create application error:', err);
        return errorResponse(
            res, 'Could not save application', 500
        );
    }
};

exports.updateApplication = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes, received_amount, received_date } = req.body;

        const [existing] = await db.query('SELECT * FROM applications WHERE id = ? AND user_id = ?', [id, req.user.id]);

        if (existing.length === 0) {
            return errorResponse(res, 'Application not found or unauthorized', 404);
        }

        const oldApp = existing[0];

        await db.query(`
            UPDATE applications 
            SET status = ?, notes = ?, received_amount = ?, received_date = ? 
            WHERE id = ?`,
            [status || oldApp.status, notes || oldApp.notes, received_amount || oldApp.received_amount, received_date || oldApp.received_date, id]
        );

        if (status && status !== oldApp.status) {
            const [users] = await db.query('SELECT name, email, mobile FROM users WHERE id = ?', [req.user.id]);
            const [scholarships] = await db.query('SELECT name FROM scholarships WHERE id = ?', [oldApp.scholarship_id]);

            if (users.length && scholarships.length) {
                const user = users[0];
                const scholarship = scholarships[0];

                await db.query(`
                    INSERT INTO notifications (user_id, type, title, message, scholarship_id)
                    VALUES (?, 'status_update', 'Status Update: ${scholarship.name}', 'Your application status has been updated to: ${status}.', ?)`,
                    [req.user.id, oldApp.scholarship_id]
                );

                const sendEmail = require('../utils/sendEmail');
                await sendEmail({
                    to: user.email,
                    subject: `Application Status Update: ${scholarship.name}`,
                    html: `
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                            <h2>Application Status Update</h2>
                            <p>Hi ${user.name},</p>
                            <p>Your application status for <strong>${scholarship.name}</strong> has been updated to: <strong style="text-transform: uppercase;">${status}</strong>.</p>
                            <p>Check your dashboard for more details.</p>
                            <br/>
                            <a href="${process.env.FRONTEND_URL}/applications" style="background-color: #FF6B35; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Applications</a>
                        </div>
                    `
                });

                const sendSMS = require('../utils/sendSMS');
                if (user.mobile) {
                    await sendSMS(user.mobile, `ScholarMatch: Your application status for ${scholarship.name} has been updated to ${status.toUpperCase()}. Check your dashboard.`);
                }
            }
        }

        const [updated] = await db.query('SELECT * FROM applications WHERE id = ?', [id]);
        return successResponse(res, updated[0], 'Application updated successfully');

    } catch (err) {
        console.error('[applicationController.update]', err);
        return errorResponse(res, 'Server error updating application', 500);
    }
};

exports.deleteApplication = async (req, res) => {
    try {
        await db.query('DELETE FROM applications WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        return successResponse(res, null, 'Application deleted successfully');
    } catch (err) {
        return errorResponse(res, 'Server error deleting application', 500);
    }
};
