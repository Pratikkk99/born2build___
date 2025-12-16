import pool from '../config/database.js';

export const checkServerHealth = async () => {
  const health = {
    server: 'running',
    database: 'unknown',
    timestamp: new Date().toISOString(),
  };

  try {
    const result = await pool.query('SELECT NOW()');
    if (result.rows.length > 0) {
      health.database = 'connected';
    }
  } catch (error) {
    health.database = 'disconnected';
    health.databaseError = error.message;
  }

  return health;
};

