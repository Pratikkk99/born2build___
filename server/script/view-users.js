import pool from '../config/database.js';

const viewUsers = async () => {
    try {
        const result = await pool.query('SELECT * FROM b2b_users LIMIT 1');
        if (result.rows.length > 0) {
            console.log(Object.keys(result.rows[0]));
        } else {
            console.log('No users found, cannot determine schema from data.');
        }
    } catch (err) {
        console.error('Error executing query', err);
    } finally {
        await pool.end();
    }
};

viewUsers();
