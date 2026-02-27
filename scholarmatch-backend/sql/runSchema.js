const fs = require('fs');
const path = require('path');
const db = require('../config/db');

async function runSchema() {
    try {
        const schemaPath = path.join(__dirname, 'schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');

        const statements = schema
            .replace(/--.*$/gm, '') // Remove simple comments
            .split(';')
            .filter(stmt => stmt.trim().length > 0);

        for (const statement of statements) {
            await db.query(statement);
        }

        console.log('Schema executed successfully.');
    } catch (err) {
        console.error('Error executing schema:', err.message);
    } finally {
        process.exit(0);
    }
}

runSchema();
