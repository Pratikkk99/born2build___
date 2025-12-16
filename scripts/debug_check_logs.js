const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config({ path: '../server/.env' });

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    ssl: { rejectUnauthorized: false },
});

async function checkLogs() {
    try {
        const email = 'logtest@test.com';

        // Get user ID
        const userRes = await pool.query('SELECT user_id, user_email FROM b2b_users WHERE user_email = $1', [email]);
        if (userRes.rows.length === 0) {
            console.log('User not found');
            return;
        }
        const userId = userRes.rows[0].user_id;
        console.log(`Checking logs for User ID: ${userId} (${email})`);

        // Check Diet Logs
        const dietRes = await pool.query('SELECT * FROM diet_logs WHERE member_id = $1', [userId]);
        console.log(`Diet Logs Found: ${dietRes.rows.length}`);
        if (dietRes.rows.length > 0) {
            console.log('Sample Diet Log:', JSON.stringify(dietRes.rows[0], null, 2));
        }

        // Check Workout Logs
        const workRes = await pool.query('SELECT * FROM workout_logs WHERE member_id = $1', [userId]);
        console.log(`Workout Logs Found: ${workRes.rows.length}`);
        if (workRes.rows.length > 0) {
            console.log('Sample Workout Log:', JSON.stringify(workRes.rows[0], null, 2));
        }

    } catch (err) {
        console.error('Error:', err);
    } finally {
        await pool.end();
    }
}

checkLogs();
