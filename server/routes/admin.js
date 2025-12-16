import express from 'express';
import pool from '../config/database.js';
import { hashPassword, generateRandomPassword } from '../utils/password.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all users (for admin to see trainers, diet experts, etc.)
router.get('/users', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { role } = req.query;
    let query = 'SELECT user_id, user_full_name, user_email, user_phone, user_role, user_status, last_update_dt FROM b2b_users WHERE 1=1';
    const params = [];

    if (role) {
      query += ' AND user_role = $1';
      params.push(role);
    }

    query += ' ORDER BY user_full_name';

    const result = await pool.query(query, params);
    res.json({ success: true, users: result.rows });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create new member
router.post('/members', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { fullName, phoneNumber, email, trainer, dietExpert, programStartDate } = req.body;

    if (!fullName || !phoneNumber || !email || !programStartDate) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Check if email already exists
    const emailCheck = await pool.query('SELECT user_id FROM b2b_users WHERE user_email = $1', [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Email already exists' });
    }

    // Generate random password
    const tempPassword = generateRandomPassword();
    const hashedPassword = await hashPassword(tempPassword);

    // Create user account
    const userResult = await pool.query(
      `INSERT INTO b2b_users (user_full_name, user_email, user_phone, user_password, user_role, user_status, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, $4, 'member', 'active', $5, NOW())
       RETURNING user_id`,
      [fullName, email, phoneNumber, hashedPassword, req.user.user_id]
    );

    const memberId = userResult.rows[0].user_id;

    // Create member profile
    await pool.query(
      `INSERT INTO member_profiles (member_id, program_start_date, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, NOW())`,
      [memberId, programStartDate, req.user.user_id]
    );

    res.json({
      success: true,
      member: {
        member_id: memberId,
        full_name: fullName,
        email: email,
      },
      credentials: {
        email: email,
        password: tempPassword,
      },
    });
  } catch (error) {
    console.error('Error creating member:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Add trainer
router.post('/trainers', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { fullName, phoneNumber, email } = req.body;

    if (!fullName || !phoneNumber || !email) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Check if email already exists
    const emailCheck = await pool.query('SELECT user_id FROM b2b_users WHERE user_email = $1', [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Email already exists' });
    }

    // Generate random password
    const tempPassword = generateRandomPassword();
    const hashedPassword = await hashPassword(tempPassword);

    const result = await pool.query(
      `INSERT INTO b2b_users (user_full_name, user_email, user_phone, user_password, user_role, user_status, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, $4, 'trainer', 'active', $5, NOW())
       RETURNING user_id, user_full_name, user_email, user_phone`,
      [fullName, email, phoneNumber, hashedPassword, req.user.user_id]
    );

    res.json({
      success: true,
      trainer: result.rows[0],
      credentials: {
        email: email,
        password: tempPassword,
      },
    });
  } catch (error) {
    console.error('Error creating trainer:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Add diet expert
router.post('/diet-experts', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { fullName, phoneNumber, email } = req.body;

    if (!fullName || !phoneNumber || !email) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    // Check if email already exists
    const emailCheck = await pool.query('SELECT user_id FROM b2b_users WHERE user_email = $1', [email]);
    if (emailCheck.rows.length > 0) {
      return res.status(400).json({ success: false, error: 'Email already exists' });
    }

    // Generate random password
    const tempPassword = generateRandomPassword();
    const hashedPassword = await hashPassword(tempPassword);

    const result = await pool.query(
      `INSERT INTO b2b_users (user_full_name, user_email, user_phone, user_password, user_role, user_status, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, $4, 'diet', 'active', $5, NOW())
       RETURNING user_id, user_full_name, user_email, user_phone`,
      [fullName, email, phoneNumber, hashedPassword, req.user.user_id]
    );

    res.json({
      success: true,
      dietExpert: result.rows[0],
      credentials: {
        email: email,
        password: tempPassword,
      },
    });
  } catch (error) {
    console.error('Error creating diet expert:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

