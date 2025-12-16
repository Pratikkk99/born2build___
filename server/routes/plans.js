import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get diet plan for member
router.get('/diet/:memberId', authenticateToken, async (req, res) => {
  try {
    const { memberId } = req.params;
    
    const result = await pool.query(
      `SELECT * FROM diet_plans
       WHERE member_id = $1
       AND valid_from <= NOW()
       AND (valid_to IS NULL OR valid_to >= NOW())
       ORDER BY valid_from DESC
       LIMIT 1`,
      [memberId]
    );

    res.json({ success: true, plan: result.rows[0] || null });
  } catch (error) {
    console.error('Error fetching diet plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create/Update diet plan (admin/trainer/diet expert)
router.post('/diet', authenticateToken, requireRole('admin', 'trainer', 'diet'), async (req, res) => {
  try {
    const { memberId, validFrom, validTo, notes } = req.body;

    if (!memberId || !validFrom) {
      return res.status(400).json({ success: false, error: 'Member ID and valid from date are required' });
    }

    const result = await pool.query(
      `INSERT INTO diet_plans (member_id, valid_from, valid_to, notes, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING diet_plan_id`,
      [memberId, validFrom, validTo || null, notes || null, req.user.user_id]
    );

    res.json({ success: true, plan: { diet_plan_id: result.rows[0].diet_plan_id } });
  } catch (error) {
    console.error('Error creating diet plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get workout plan for member
router.get('/workout/:memberId', authenticateToken, async (req, res) => {
  try {
    const { memberId } = req.params;
    
    const result = await pool.query(
      `SELECT * FROM workout_plans
       WHERE member_id = $1
       AND valid_from <= NOW()
       AND (valid_to IS NULL OR valid_to >= NOW())
       ORDER BY valid_from DESC
       LIMIT 1`,
      [memberId]
    );

    res.json({ success: true, plan: result.rows[0] || null });
  } catch (error) {
    console.error('Error fetching workout plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create/Update workout plan (admin/trainer)
router.post('/workout', authenticateToken, requireRole('admin', 'trainer'), async (req, res) => {
  try {
    const { memberId, validFrom, validTo, notes } = req.body;

    if (!memberId || !validFrom) {
      return res.status(400).json({ success: false, error: 'Member ID and valid from date are required' });
    }

    const result = await pool.query(
      `INSERT INTO workout_plans (member_id, valid_from, valid_to, notes, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, $4, $5, NOW())
       RETURNING workout_plan_id`,
      [memberId, validFrom, validTo || null, notes || null, req.user.user_id]
    );

    res.json({ success: true, plan: { workout_plan_id: result.rows[0].workout_plan_id } });
  } catch (error) {
    console.error('Error creating workout plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

