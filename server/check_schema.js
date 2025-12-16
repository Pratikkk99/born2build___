import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

import pool from './config/database.js';

const checkSchema = async () => {
    try {
        const res = await pool.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'member_profiles'
    `);
        console.log("Member Profiles Columns:", res.rows.map(r => r.column_name));

        const res2 = await pool.query(`
        SELECT column_name
        FROM information_schema.columns
        WHERE table_name = 'b2b_users'
    `);
        console.log("Users Columns:", res2.rows.map(r => r.column_name));

    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
};

checkSchema();
