const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'scholarmatch',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: '+05:30',
    charset: 'utf8mb4',
});

// Test connection on startup
(async () => {
    try {
        const conn = await pool.getConnection();
        console.log('MySQL connected to database:'
            + ' ' + process.env.DB_NAME);
        conn.release();
    } catch (err) {
        console.error('MySQL connection FAILED:', err.message);
        console.error('Check your .env DB_ variables');
        process.exit(1);
    }
})();

module.exports = pool;
