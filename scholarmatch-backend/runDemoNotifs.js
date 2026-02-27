require('dotenv').config();
const db = require('./config/db');

const SEED_QUERIES = [
    `DELETE FROM notifications WHERE title IN ('🎉 Welcome to ScholarMatch!', '🎯 New Match: Central Sector Scholarship', '⏰ Urgent: 7 Days Left — Tata Capital', '💰 New Match: Reliance Foundation', '📅 30 Days Left — Post Matric OBC', '📊 Your Profile Score: 85%');`,

    `INSERT INTO notifications (user_id, type, title, message, scholarship_id, is_read, created_at)
   SELECT u.id, 'system', '🎉 Welcome to ScholarMatch!', 'Your account is set up successfully! Complete your profile to discover scholarships worth Rs.1,40,000+ waiting for you right now.', NULL, 0, NOW() - INTERVAL 1 HOUR
   FROM users u WHERE u.role = 'student';`,

    `INSERT INTO notifications (user_id, type, title, message, scholarship_id, is_read, created_at)
   SELECT u.id, 'new_match', '🎯 New Match: Central Sector Scholarship', 'Great news! You qualify for the Central Sector Scholarship worth Rs.12,000 per year from Ministry of Education. Deadline in 45 days — apply early!', 1, 0, NOW() - INTERVAL 30 MINUTE
   FROM users u WHERE u.role = 'student';`,

    `INSERT INTO notifications (user_id, type, title, message, scholarship_id, is_read, created_at)
   SELECT u.id, 'deadline_7', '⏰ Urgent: 7 Days Left — Tata Capital', 'Tata Capital Pankh Scholarship worth Rs.50,000 closes in just 7 days! You have a 87% match score. Do not miss this opportunity!', 2, 0, NOW() - INTERVAL 2 HOUR
   FROM users u WHERE u.role = 'student';`,

    `INSERT INTO notifications (user_id, type, title, message, scholarship_id, is_read, created_at)
   SELECT u.id, 'new_match', '💰 New Match: Reliance Foundation', 'You qualify for Reliance Foundation Scholarship worth Rs.2,00,000! This is one of the highest value scholarships matching your profile.', 3, 0, NOW() - INTERVAL 3 HOUR
   FROM users u WHERE u.role = 'student';`,

    `INSERT INTO notifications (user_id, type, title, message, scholarship_id, is_read, created_at)
   SELECT u.id, 'deadline_30', '📅 30 Days Left — Post Matric OBC', 'Post Matric Scholarship for OBC students worth Rs.25,000 closes in 30 days. Start collecting your documents now!', 4, 1, NOW() - INTERVAL 1 DAY
   FROM users u WHERE u.role = 'student';`,

    `INSERT INTO notifications (user_id, type, title, message, is_read, created_at)
   SELECT u.id, 'system', '📊 Your Profile Score: 85%', 'Your profile is 85% complete! Add your disability status and sports achievements to unlock more scholarships.', 1, NOW() - INTERVAL 2 DAY
   FROM users u WHERE u.role = 'student';`
];

async function runNotifSeed() {
    const connection = await db.getConnection();
    try {
        for (let query of SEED_QUERIES) {
            await connection.query(query);
        }
        console.log('Demo notifications seeded successfully.');
    } catch (err) {
        console.error('Error seeding notifications:', err);
    } finally {
        connection.release();
        process.exit(0);
    }
}

runNotifSeed();
