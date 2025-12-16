import pool from './config/database.js';

const updateSchema = async () => {
    try {
        await pool.query(`
            ALTER TABLE member_profiles 
            ADD COLUMN IF NOT EXISTS trainer_id INTEGER REFERENCES b2b_users(user_id),
            ADD COLUMN IF NOT EXISTS dietician_id INTEGER REFERENCES b2b_users(user_id);
        `);
        console.log("Added trainer_id and dietician_id to member_profiles.");

        await pool.query(`
            ALTER TABLE b2b_users 
            ADD COLUMN IF NOT EXISTS user_bio TEXT;
        `);
        console.log("Added user_bio to b2b_users.");

    } catch (err) {
        console.error("Error updating schema:", err);
    } finally {
        await pool.end();
    }
};

updateSchema();
