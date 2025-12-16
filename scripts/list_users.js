import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../server/.env') });

import pool from '../server/config/database.js';

const listUsers = async () => {
    try {
        const res = await pool.query('SELECT user_id, user_full_name, user_email, user_role, user_status FROM b2b_users ORDER BY user_id');
        console.table(res.rows);
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
};

listUsers();
