async function run() {
    const db = require('../config/db');
    const sendEmail = require('./sendEmail');
    const sendSMS = require('./sendSMS');

    const checkDays = [30, 7, 1, 0];

    for (const days of checkDays) {

        const targetDate = new Date();
        targetDate.setDate(targetDate.getDate() + days);
        const dateStr = targetDate.toISOString().split('T')[0];

        // Find scholarships with this deadline
        const [scholarships] = await db.query(
            'SELECT * FROM scholarships WHERE deadline = ?'
            + ' AND is_active = 1',
            [dateStr]
        );

        for (const scholarship of scholarships) {

            // Find all students who match this scholarship
            // and have not yet received it
            const [students] = await db.query(
                `SELECT u.id, u.name, u.email, u.mobile,
                a.status
         FROM users u
         JOIN student_profiles sp ON u.id = sp.user_id
         LEFT JOIN applications a
           ON u.id = a.user_id
           AND a.scholarship_id = ?
         WHERE u.role = 'student'
           AND (a.status IS NULL
                OR a.status NOT IN
                   ('received','rejected'))`,
                [scholarship.id]
            );

            for (const student of students) {

                const type = days === 30 ? 'deadline_30'
                    : days === 7 ? 'deadline_7'
                        : days === 1 ? 'deadline_1'
                            : 'deadline_today';

                const title = days === 0
                    ? 'Last day to apply!'
                    : days + ' days left to apply';

                const message = `${scholarship.name} deadline`
                    + ` is ${days === 0 ? 'TODAY' : 'in ' + days
                        + ' days'}. Amount: Rs.${scholarship.amount}.`
                    + ` Apply now!`;

                // Insert notification
                await db.query(
                    `INSERT INTO notifications
           (user_id, type, title, message, scholarship_id)
           VALUES (?, ?, ?, ?, ?)`,
                    [student.id, type, title,
                        message, scholarship.id]
                );

                // Send email
                if (typeof sendEmail === 'function') {
                    await sendEmail({
                        to: student.email,
                        subject: title + ' — ' + scholarship.name,
                        text: message,
                        name: student.name,
                        scholarship
                    });
                }

                // Send SMS if mobile exists
                if (student.mobile && typeof sendSMS === 'function') {
                    await sendSMS(student.mobile, message);
                }
            }
        }
    }

    console.log('Deadline checker completed');
}

module.exports = { run };
