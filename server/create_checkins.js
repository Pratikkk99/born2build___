import pool from './config/database.js';

const createCheckinTable = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS member_checkins (
                checkin_id SERIAL PRIMARY KEY,
                member_id INTEGER REFERENCES b2b_users(user_id),
                checkin_date DATE DEFAULT CURRENT_DATE,
                weight DECIMAL(5,2),
                mood INTEGER,
                energy_level VARCHAR(20),
                water_intake INTEGER,
                notes TEXT,
                photo_url TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);
        console.log("Created member_checkins table.");
    } catch (err) {
        console.error("Error creating checkins table:", err);
    } finally {
        await pool.end();
    }
};

createCheckinTable();
