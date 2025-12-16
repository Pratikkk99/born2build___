import pool from '../config/database.js';

const checkSchema = async () => {
    try {
        const result = await pool.query(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'b2b_users'
    `);
        console.log(JSON.stringify(result.rows, null, 2));
    } catch (err) {
        console.error('Error executing query', err);
    } finally {
        await pool.end();
    }
};

checkSchema();
