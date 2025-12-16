import pool from './config/database.js';

async function createTables() {
  try {
    console.log('Verifying tables...');

    // Weekly Plans Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS weekly_plans (
        plan_id SERIAL PRIMARY KEY,
        member_id INTEGER REFERENCES b2b_users(user_id),
        creator_id INTEGER REFERENCES b2b_users(user_id),
        plan_type VARCHAR(20) CHECK (plan_type IN ('diet', 'workout')),
        week_start_date DATE NOT NULL,
        content JSONB NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        status VARCHAR(20) DEFAULT 'active'
      );
    `);
    console.log('weekly_plans table created/verified.');

    // Member Checkins Table
    await pool.query(`
       CREATE TABLE IF NOT EXISTS member_checkins (
        checkin_id SERIAL PRIMARY KEY,
        member_id INTEGER REFERENCES b2b_users(user_id),
        checkin_date DATE DEFAULT CURRENT_DATE,
        weight DECIMAL(5,2),
        mood VARCHAR(50),
        energy_level INTEGER,
        water_intake INTEGER,
        notes TEXT,
        photos JSONB,
        coach_feedback TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    console.log('member_checkins table created/verified.');

  } catch (err) {
    console.error('Error creating tables:', err);
  } finally {
    await pool.end();
  }
}

createTables();
