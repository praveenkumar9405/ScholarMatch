const db = require('../config/db');
const { successResponse, errorResponse } = require('../utils/helpers');

exports.getStats = async (req, res) => {
    try {
        const [[{ total_users }]] = await db.query("SELECT COUNT(*) as total_users FROM users WHERE role = 'student'");
        const [[{ total_scholarships }]] = await db.query("SELECT COUNT(*) as total_scholarships FROM scholarships WHERE is_active = 1");
        const [[{ applications_today }]] = await db.query("SELECT COUNT(*) as applications_today FROM applications WHERE DATE(created_at) = CURDATE()");
        const [[{ new_users_week }]] = await db.query("SELECT COUNT(*) as new_users_week FROM users WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)");
        const [[{ expiring_7_days }]] = await db.query("SELECT COUNT(*) as expiring_7_days FROM scholarships WHERE deadline BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY) AND is_active = 1");

        return successResponse(res, {
            total_users,
            total_scholarships,
            applications_today,
            new_users_week,
            expiring_7_days
        }, 'Admin stats fetched');
    } catch (err) {
        console.error('[adminController.getStats]', err);
        return errorResponse(res, 'Server error', 500);
    }
};

exports.createScholarship = async (req, res) => {
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const s = req.body;

        const [result] = await conn.query(`
            INSERT INTO scholarships (
                name, provider, provider_logo, category, amount, frequency, deadline, 
                apply_link, description, how_to_apply, min_cgpa, max_income, 
                gender_eligibility, needs_disability, needs_sports, needs_ncc, 
                needs_nss, needs_minority, is_first_gen_only, created_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            s.name, s.provider, s.provider_logo || null, s.category, s.amount, s.frequency || 'one-time',
            s.deadline, s.apply_link || null, s.description || null, s.how_to_apply || null,
            s.min_cgpa || 0, s.max_income || 'any', s.gender_eligibility || 'all',
            s.needs_disability || 0, s.needs_sports || 0, s.needs_ncc || 0, s.needs_nss || 0,
            s.needs_minority || 0, s.is_first_gen_only || 0, req.user.id
        ]);

        const sid = result.insertId;

        if (s.castes && s.castes.length) {
            for (const c of s.castes) await conn.query('INSERT INTO scholarship_castes (scholarship_id, caste) VALUES (?, ?)', [sid, c]);
        }
        if (s.states && s.states.length) {
            for (const st of s.states) await conn.query('INSERT INTO scholarship_states (scholarship_id, state_name) VALUES (?, ?)', [sid, st]);
        }
        if (s.courses && s.courses.length) {
            for (const c of s.courses) await conn.query('INSERT INTO scholarship_courses (scholarship_id, course_name) VALUES (?, ?)', [sid, c]);
        }
        if (s.years && s.years.length) {
            for (const y of s.years) await conn.query('INSERT INTO scholarship_years (scholarship_id, year_number) VALUES (?, ?)', [sid, y]);
        }
        if (s.documents && s.documents.length) {
            for (const d of s.documents) await conn.query('INSERT INTO scholarship_documents (scholarship_id, document_name) VALUES (?, ?)', [sid, d.name || d]);
        }

        await conn.commit();

        // Notification matching - find students whose profiles match roughly
        // For simplicity, we create a generic 'new_match' notification for all students (in production, narrow this down)
        // Here we just insert dynamically for active students as an example of the notification
        const [students] = await db.query("SELECT id, mobile FROM users WHERE role = 'student' LIMIT 50");
        const sendSMS = require('../utils/sendSMS');
        for (const stu of students) {
            await db.query(`
                INSERT INTO notifications (user_id, type, title, message, scholarship_id)
                VALUES (?, 'new_match', 'New Scholarship Match!', ?, ?)
             `, [stu.id, `A new scholarship "${s.name}" was just added!`, sid]);

            if (stu.mobile) {
                await sendSMS(stu.mobile, `ScholarMatch: A new scholarship "${s.name}" for Rs.${s.amount} was just added! Check your dashboard.`);
            }
        }

        return successResponse(res, { id: sid, ...s }, 'Scholarship added successfully', 201);
    } catch (err) {
        await conn.rollback();
        console.error('[adminController.addScholarship]', err);
        return errorResponse(res, 'Server error adding scholarship', 500);
    } finally {
        conn.release();
    }
};

exports.getScholarships = async (req, res) => {
    try {
        const [scholarships] = await db.query('SELECT * FROM scholarships ORDER BY created_at DESC');
        return successResponse(res, scholarships, 'Scholarships fetched');
    } catch (err) {
        return errorResponse(res, 'Server error fetching scholarships', 500);
    }
};

exports.updateScholarship = async (req, res) => {
    try {
        const { id } = req.params;
        const s = req.body;

        await db.query(`
            UPDATE scholarships SET 
                name = COALESCE(?, name), provider = COALESCE(?, provider), category = COALESCE(?, category), 
                amount = COALESCE(?, amount), deadline = COALESCE(?, deadline), apply_link = COALESCE(?, apply_link), 
                description = COALESCE(?, description), is_active = COALESCE(?, is_active)
            WHERE id = ?`,
            [s.name, s.provider, s.category, s.amount, s.deadline, s.apply_link, s.description, s.is_active, id]
        );
        return successResponse(res, { id }, 'Scholarship updated');
    } catch (err) {
        return errorResponse(res, 'Server error updating scholarship', 500);
    }
};

exports.deleteScholarship = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM scholarships WHERE id = ?', [id]);
        return successResponse(res, { id }, 'Scholarship deleted');
    } catch (err) {
        return errorResponse(res, 'Server error deleting scholarship', 500);
    }
};

exports.getUsers = async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, name, email, mobile, role, is_verified, created_at FROM users ORDER BY created_at DESC');
        return successResponse(res, users, 'Users fetched');
    } catch (err) {
        return errorResponse(res, 'Server error fetching users', 500);
    }
};

exports.getFraudReports = async (req, res) => {
    try {
        const [reports] = await db.query(`
            SELECT f.*, s.name as scholarship_name, u.name as reporter_name
            FROM fraud_reports f
            JOIN scholarships s ON f.scholarship_id = s.id
            JOIN users u ON f.reported_by = u.id
            ORDER BY f.created_at DESC
        `);
        return successResponse(res, reports, 'Reports fetched');
    } catch (err) {
        return errorResponse(res, 'Server error fetching reports', 500);
    }
};
