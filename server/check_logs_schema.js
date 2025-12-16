import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import pool from './config/database.js';

const checkLogsSchema = async () => {
    try {
        const res = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'diet_logs'
    `);
        console.log("Diet Logs Columns:", res.rows);

        const res2 = await pool.query(`
        SELECT column_name, data_type
        FROM information_schema.columns
        WHERE table_name = 'workout_logs'
    `);
        console.log("Workout Logs Columns:", res2.rows);

    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
};

checkLogsSchema();
