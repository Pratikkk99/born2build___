import pool from './config/database.js';

const createExtraTables = async () => {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS member_assignments (
                assignment_id SERIAL PRIMARY KEY,
                member_id INTEGER UNIQUE REFERENCES b2b_users(user_id),
                trainer_id INTEGER REFERENCES b2b_users(user_id),
                dietician_id INTEGER REFERENCES b2b_users(user_id),
                updated_at TIMESTAMP DEFAULT NOW(),
                updated_by INTEGER REFERENCES b2b_users(user_id)
            );
        `);
        console.log("Created member_assignments table.");

        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_profiles_ext (
                user_id INTEGER PRIMARY KEY REFERENCES b2b_users(user_id),
                bio TEXT,
                specialties TEXT,
                experience_years INTEGER,
                updated_at TIMESTAMP DEFAULT NOW()
            );
        `);
        console.log("Created user_profiles_ext table.");

    } catch (err) {
        console.error("Error creating tables:", err);
    } finally {
        await pool.end();
    }
};

createExtraTables();
