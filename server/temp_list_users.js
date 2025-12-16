import dotenv from 'dotenv';
import pool from './config/database.js';

dotenv.config();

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
