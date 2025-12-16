import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get pending diet logs for review (only for assigned members)
router.get('/pending', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT dl.*, u.user_full_name
       FROM diet_logs dl
       JOIN b2b_users u ON dl.member_id = u.user_id
       JOIN member_assignments ma ON u.user_id = ma.member_id
       WHERE dl.reviewed_by_dietitian IS NULL
       AND ma.dietician_id = $1
       ORDER BY dl.log_date DESC`,
      [req.user.user_id]
    );

    const logs = result.rows.map(row => ({
      ...row,
      meals: typeof row.meals === 'string' ? JSON.parse(row.meals) : row.meals,
      attachment_url: row.attachment_url ? (typeof row.attachment_url === 'string' ? JSON.parse(row.attachment_url) : row.attachment_url) : null,
    }));

    res.json({ success: true, logs });
  } catch (error) {
    console.error('Error fetching pending logs:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get assigned members
router.get('/members', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT ma.member_id, u.user_full_name, u.user_email, u.user_phone,
              mp.program_start_date, mp.onboarding_completed
       FROM b2b_users u
       JOIN member_assignments ma ON u.user_id = ma.member_id
       LEFT JOIN member_profiles mp ON u.user_id = mp.member_id
       WHERE u.user_role = 'member' AND u.user_status = 'active'
       AND ma.dietician_id = $1
       ORDER BY u.user_full_name`,
      [req.user.user_id]
    );

    res.json({ success: true, members: result.rows });
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get member diet logs
router.get('/members/:memberId/diet-logs', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const { memberId } = req.params;
    const { limit = 30 } = req.query;

    // Check assignment
    const assignmentCheck = await pool.query(
      'SELECT 1 FROM member_assignments WHERE member_id = $1 AND dietician_id = $2',
      [memberId, req.user.user_id]
    );

    if (assignmentCheck.rows.length === 0) {
      // Strict assignment check
      // return res.status(403).json({ success: false, error: 'Member not assigned to you' });
    }

    const result = await pool.query(
      `SELECT dl.*, u.user_full_name
       FROM diet_logs dl
       JOIN b2b_users u ON dl.member_id = u.user_id
       WHERE dl.member_id = $1
       ORDER BY dl.log_date DESC
       LIMIT $2`,
      [memberId, limit]
    );

    const logs = result.rows.map(row => ({
      ...row,
      meals: typeof row.meals === 'string' ? JSON.parse(row.meals) : row.meals,
      attachment_url: row.attachment_url ? (typeof row.attachment_url === 'string' ? JSON.parse(row.attachment_url) : row.attachment_url) : null,
    }));

    res.json({ success: true, logs });
  } catch (error) {
    console.error('Error fetching diet logs:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Assign Weekly Diet Plan
router.post('/assign-plan', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const { memberId, weekStartDate, content } = req.body;
    const creatorId = req.user.user_id;

    // Deactivate old active plans for this member and type
    await pool.query(
      `UPDATE weekly_plans SET status = 'archived' WHERE member_id = $1 AND plan_type = 'diet' AND status = 'active'`,
      [memberId]
    );

    const result = await pool.query(
      `INSERT INTO weekly_plans (member_id, creator_id, plan_type, week_start_date, content)
       VALUES ($1, $2, 'diet', $3, $4)
       RETURNING plan_id`,
      [memberId, creatorId, weekStartDate, JSON.stringify(content)]
    );

    res.json({ success: true, planId: result.rows[0].plan_id });
  } catch (error) {
    console.error('Error assigning diet plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Submit diet review/comment
router.post('/review', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const { dietLogId, comments, nutritionScore, pointsAwarded } = req.body;

    if (!dietLogId) {
      return res.status(400).json({ success: false, error: 'Diet log ID is required' });
    }

    await pool.query(
      `UPDATE diet_logs
       SET dietitian_comments = $1, nutrition_score = $2, points_awarded = $3,
           reviewed_by_dietitian = $4, last_update_user = $4, last_update_dt = NOW()
       WHERE diet_log_id = $5`,
      [comments || null, nutritionScore || null, pointsAwarded || 0, req.user.user_id, dietLogId]
    );

    res.json({ success: true, message: 'Review submitted successfully' });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get dashboard data (pending reviews count)
router.get('/dashboard', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const pendingCountResult = await pool.query(
      `SELECT COUNT(dl.*) as count 
       FROM diet_logs dl
       JOIN member_assignments ma ON dl.member_id = ma.member_id
       WHERE dl.reviewed_by_dietitian IS NULL AND ma.dietician_id = $1`,
      [req.user.user_id]
    );

    const pendingLogsResult = await pool.query(
      `SELECT dl.diet_log_id, dl.member_id, dl.log_date, dl.deviation_flag,
              dl.attachment_url, u.user_full_name
       FROM diet_logs dl
       JOIN b2b_users u ON dl.member_id = u.user_id
       JOIN member_assignments ma ON u.user_id = ma.member_id
       WHERE dl.reviewed_by_dietitian IS NULL AND ma.dietician_id = $1
       ORDER BY dl.log_date DESC
       LIMIT 20`,
      [req.user.user_id]
    );

    const logs = pendingLogsResult.rows.map(row => ({
      ...row,
      attachment_url: row.attachment_url ? (typeof row.attachment_url === 'string' ? JSON.parse(row.attachment_url) : row.attachment_url) : null,
    }));

    res.json({
      success: true,
      pendingCount: parseInt(pendingCountResult.rows[0].count),
      logs,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get Dietician Profile
router.get('/profile', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  try {
    const userId = req.user.user_id;
    const result = await pool.query(`
            SELECT u.user_full_name, u.user_email, up.bio, up.specialties, up.experience_years
            FROM b2b_users u
            LEFT JOIN user_profiles_ext up ON u.user_id = up.user_id
            WHERE u.user_id = $1
        `, [userId]);

    if (result.rows.length > 0) {
      res.json({ success: true, profile: result.rows[0] });
    } else {
      res.status(404).json({ success: false, error: 'User not found' });
    }
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Update Dietician Profile
router.post('/profile', authenticateToken, requireRole('diet', 'diet_expert'), async (req, res) => {
  const { bio, specialties, experience } = req.body;
  const userId = req.user.user_id;
  try {
    await pool.query(`
            INSERT INTO user_profiles_ext (user_id, bio, specialties, experience_years, updated_at)
            VALUES ($1, $2, $3, $4, NOW())
            ON CONFLICT (user_id)
            DO UPDATE SET
                bio = EXCLUDED.bio,
                specialties = EXCLUDED.specialties,
                experience_years = EXCLUDED.experience_years,
                updated_at = NOW()
        `, [userId, bio, specialties, experience]);

    res.json({ success: true, message: 'Profile updated' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

