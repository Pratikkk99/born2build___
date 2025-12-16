import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get expert feedback for member
router.get('/member/:memberId', authenticateToken, async (req, res) => {
  try {
    const { memberId } = req.params;
    
    const result = await pool.query(
      `SELECT * FROM expert_feedback
       WHERE member_id = $1
       ORDER BY week_number DESC`,
      [memberId]
    );

    res.json({ success: true, feedback: result.rows });
  } catch (error) {
    console.error('Error fetching feedback:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Create expert feedback (trainer/diet expert)
router.post('/', authenticateToken, requireRole('trainer', 'diet'), async (req, res) => {
  try {
    const { memberId, weekNumber, comments, adherenceScore, recommendedActions } = req.body;

    if (!memberId || !weekNumber) {
      return res.status(400).json({ success: false, error: 'Member ID and week number are required' });
    }

    const result = await pool.query(
      `INSERT INTO expert_feedback (member_id, week_number, comments, adherence_score, recommended_actions, last_update_user, last_update_dt)
       VALUES ($1, $2, $3, $4, $5, $6, NOW())
       RETURNING expert_feedback_id`,
      [memberId, weekNumber, comments || null, adherenceScore || null, recommendedActions || null, req.user.user_id]
    );

    res.json({ success: true, feedback: { expert_feedback_id: result.rows[0].expert_feedback_id } });
  } catch (error) {
    console.error('Error creating feedback:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

