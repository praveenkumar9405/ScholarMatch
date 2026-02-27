require('dotenv').config({ path: '../.env' });
const db = require('../config/db');

const sql1 = `
DELETE FROM notifications
WHERE title IN (
  '🎉 Welcome to ScholarMatch!',
  '🎯 New Match: Central Sector Scholarship',
  '⏰ Urgent: 7 Days Left — Tata Capital',
  '💰 New Match: Reliance Foundation',
  '📅 30 Days Left — Post Matric OBC',
  '📊 Your Profile Score: 85%',
  'Welcome to ScholarMatch!',
  'Scholarship Match Found!'
);
`;

const sql2 = `
INSERT INTO notifications
(user_id, type, title, message,
 scholarship_id, is_read, created_at)
SELECT u.id,
  'system',
  '🎉 Welcome to ScholarMatch!',
  'Your account is set up successfully! Complete your profile to discover scholarships worth Rs.1,40,000+ waiting for you right now.',
  NULL, 0,
  DATE_SUB(NOW(), INTERVAL 1 HOUR)
FROM users u WHERE u.role = 'student';
`;

const sql3 = `
INSERT INTO notifications
(user_id, type, title, message,
 scholarship_id, is_read, created_at)
SELECT u.id,
  'new_match',
  '🎯 New Match: Central Sector Scholarship',
  'Great news! You qualify for the Central Sector Scholarship worth Rs.12,000 per year from Ministry of Education. Deadline in 45 days — apply early!',
  1, 0,
  DATE_SUB(NOW(), INTERVAL 30 MINUTE)
FROM users u WHERE u.role = 'student';
`;

const sql4 = `
INSERT INTO notifications
(user_id, type, title, message,
 scholarship_id, is_read, created_at)
SELECT u.id,
  'deadline_7',
  '⏰ Urgent: 7 Days Left — Tata Capital',
  'Tata Capital Pankh Scholarship worth Rs.50,000 closes in just 7 days! You have a 87% match score. Do not miss this opportunity!',
  2, 0,
  DATE_SUB(NOW(), INTERVAL 2 HOUR)
FROM users u WHERE u.role = 'student';
`;

const sql5 = `
INSERT INTO notifications
(user_id, type, title, message,
 scholarship_id, is_read, created_at)
SELECT u.id,
  'new_match',
  '💰 New Match: Reliance Foundation',
  'You qualify for Reliance Foundation Scholarship worth Rs.2,00,000! This is one of the highest value scholarships matching your profile.',
  3, 0,
  DATE_SUB(NOW(), INTERVAL 3 HOUR)
FROM users u WHERE u.role = 'student';
`;

const sql6 = `
INSERT INTO notifications
(user_id, type, title, message,
 scholarship_id, is_read, created_at)
SELECT u.id,
  'deadline_30',
  '📅 30 Days Left — Post Matric OBC',
  'Post Matric Scholarship for OBC students worth Rs.25,000 closes in 30 days. Start collecting your documents now!',
  4, 1,
  DATE_SUB(NOW(), INTERVAL 1 DAY)
FROM users u WHERE u.role = 'student';
`;

const sql7 = `
INSERT INTO notifications
(user_id, type, title, message,
 is_read, created_at)
SELECT u.id,
  'system',
  '📊 Your Profile Score: 85%',
  'Your profile is 85% complete! Add your disability status and sports achievements to unlock more scholarships.',
  1,
  DATE_SUB(NOW(), INTERVAL 2 DAY)
FROM users u WHERE u.role = 'student';
`;

async function run() {
    let connection;
    try {
        connection = await db.getConnection();
        await connection.query(sql1);
        await connection.query(sql2);
        await connection.query(sql3);
        await connection.query(sql4);
        await connection.query(sql5);
        await connection.query(sql6);
        await connection.query(sql7);
        console.log("Seeded notifications successfully!");
    } catch (err) {
        console.error('Seed process failed:', err);
    } finally {
        if (connection) connection.release();
        process.exit(0);
    }
}

run();
