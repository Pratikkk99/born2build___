import pool from './config/database.js';

const createTable = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                notification_id SERIAL PRIMARY KEY, 
                user_id INTEGER REFERENCES b2b_users(user_id), 
                message TEXT NOT NULL, 
                link TEXT, 
                is_read BOOLEAN DEFAULT FALSE, 
                created_at TIMESTAMP DEFAULT NOW()
            )
        `);
        console.log("Notifications table created successfully.");
    } catch (err) {
        console.error("Error creating table:", err);
    } finally {
        await pool.end();
    }
};

createTable();
