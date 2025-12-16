import pool from './config/database.js';

const createTables = async () => {
    try {
        // Diet Logs
        await pool.query(`
      CREATE TABLE IF NOT EXISTS diet_logs (
        diet_log_id SERIAL PRIMARY KEY,
        member_id INTEGER REFERENCES b2b_users(user_id),
        log_date TIMESTAMP NOT NULL DEFAULT NOW(),
        meals JSONB,
        deviation_flag BOOLEAN DEFAULT FALSE,
        attachment_url TEXT, -- Can be JSON string or single URL
        dietitian_comments TEXT,
        nutrition_score INTEGER,
        reviewed_by_dietitian INTEGER REFERENCES b2b_users(user_id),
        points_awarded INTEGER DEFAULT 0,
        last_update_user INTEGER REFERENCES b2b_users(user_id),
        last_update_dt TIMESTAMP DEFAULT NOW()
      );
    `);
        console.log('Created diet_logs table.');

        // Workout Logs
        await pool.query(`
      CREATE TABLE IF NOT EXISTS workout_logs (
        workout_log_id SERIAL PRIMARY KEY,
        member_id INTEGER REFERENCES b2b_users(user_id),
        log_date TIMESTAMP NOT NULL DEFAULT NOW(),
        completed_flag BOOLEAN DEFAULT TRUE,
        energy_level INTEGER,
        injury_report TEXT,
        attachments TEXT, -- Can be JSON string
        trainer_comments TEXT,
        reviewed_by_trainer INTEGER REFERENCES b2b_users(user_id),
        points_awarded INTEGER DEFAULT 0,
        last_update_user INTEGER REFERENCES b2b_users(user_id),
        last_update_dt TIMESTAMP DEFAULT NOW()
      );
    `);
        console.log('Created workout_logs table.');

    } catch (error) {
        console.error('Error creating tables:', error);
    } finally {
        pool.end();
    }
};

createTables();
