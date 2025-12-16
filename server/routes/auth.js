import express from 'express';
import pool from '../config/database.js';
import { comparePassword } from '../utils/password.js';
import jwt from 'jsonwebtoken';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, error: 'Name, email and password are required' });
    }

    // Check if user exists (email OR name)
    const existingUser = await pool.query('SELECT * FROM b2b_users WHERE user_email = $1 OR user_full_name = $2', [email, name]);
    if (existingUser.rows.length > 0) {
      const existing = existingUser.rows[0];
      if (existing.user_email === email) {
        return res.status(400).json({ success: false, error: 'Email already registered' });
      }
      if (existing.user_full_name === name) {
        return res.status(400).json({ success: false, error: 'User name already taken. Please choose a unique name.' });
      }
    }

    // Hash password
    const isHashedPlain = password.startsWith('$2a$') || password.startsWith('$2b$');
    let hashedPassword = password;
    if (!isHashedPlain) {
      hashedPassword = await import('../utils/password.js').then(m => m.hashPassword(password));
    }

    // Default to 'active' for now
    const status = 'active';

    // Handle last_update_user constraint
    // 1. Try to get an existing user ID
    const systemUserResult = await pool.query('SELECT user_id FROM b2b_users ORDER BY user_id ASC LIMIT 1');
    let lastUpdateUser = systemUserResult.rows.length > 0 ? systemUserResult.rows[0].user_id : null;

    let newUser;

    if (lastUpdateUser) {
      // Normal case: use existing user as the updater
      newUser = await pool.query(
        `INSERT INTO b2b_users (user_full_name, user_email, user_phone, user_password, user_role, user_status, last_update_dt, last_update_user)
         VALUES ($1, $2, $3, $4, $5, $6, NOW(), $7)
         RETURNING user_id, user_email, user_role, user_status, user_full_name`,
        [name, email, phone, hashedPassword, role || 'member', status, lastUpdateUser]
      );
    } else {
      // Bootstrap case: No users exist yet.
      // We must generate the ID manually/predictively to satisfy the FK constraint (if it references itself)
      // OR if the FK allows the same ID.
      // Strategy: Get next sequence value
      try {
        const seqResult = await pool.query("SELECT nextval('b2b_users_user_id_seq') as next_id");
        const nextId = seqResult.rows[0].next_id;

        newUser = await pool.query(
          `INSERT INTO b2b_users (user_id, user_full_name, user_email, user_phone, user_password, user_role, user_status, last_update_dt, last_update_user)
           VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), $8)
           RETURNING user_id, user_email, user_role, user_status, user_full_name`,
          [nextId, name, email, phone, hashedPassword, role || 'member', status, nextId]
        );
      } catch (seqError) {
        // Fallback if sequence name implies different naming convention or other error
        // Try inserting with hardcoded 1 as last_update_user
        newUser = await pool.query(
          `INSERT INTO b2b_users (user_full_name, user_email, user_phone, user_password, user_role, user_status, last_update_dt, last_update_user)
           VALUES ($1, $2, $3, $4, $5, $6, NOW(), 1)
           RETURNING user_id, user_email, user_role, user_status, user_full_name`,
          [name, email, phone, hashedPassword, role || 'member', status]
        );
      }
    }

    const user = newUser.rows[0];
    const token = jwt.sign(
      {
        user_id: user.user_id,
        user_email: user.user_email,
        user_role: user.user_role,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      user: {
        user_id: user.user_id,
        user_email: user.user_email,
        user_role: user.user_role,
        user_full_name: user.user_full_name,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, error: 'Internal server error: ' + error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required' });
    }

    const result = await pool.query(
      'SELECT user_id, user_email, user_password, user_role, user_full_name, user_status FROM b2b_users WHERE user_email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const user = result.rows[0];

    if (user.user_status !== 'active') {
      return res.status(403).json({ success: false, error: 'Account is not active' });
    }

    // Check if password is hashed (starts with $2a$ or $2b$) or plain text
    const isHashed = user.user_password && (user.user_password.startsWith('$2a$') || user.user_password.startsWith('$2b$'));

    let isValidPassword = false;
    if (isHashed) {
      isValidPassword = await comparePassword(password, user.user_password);
    } else {
      // For plain text passwords (backward compatibility)
      isValidPassword = password === user.user_password;
    }

    if (!isValidPassword) {
      return res.status(401).json({ success: false, error: 'Invalid email or password' });
    }

    const token = jwt.sign(
      {
        user_id: user.user_id,
        user_email: user.user_email,
        user_role: user.user_role,
      },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      user: {
        user_id: user.user_id,
        user_email: user.user_email,
        user_role: user.user_role,
        user_full_name: user.user_full_name,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

