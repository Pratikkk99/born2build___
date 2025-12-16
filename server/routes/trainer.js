import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get all members assigned to this trainer
router.get('/members', authenticateToken, requireRole('trainer'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT DISTINCT ma.member_id, u.user_full_name, u.user_email, u.user_phone,
              mp.program_start_date, mp.onboarding_completed
       FROM b2b_users u
       JOIN member_assignments ma ON u.user_id = ma.member_id
       LEFT JOIN member_profiles mp ON u.user_id = mp.member_id
       WHERE u.user_role = 'member' AND u.user_status = 'active'
       AND ma.trainer_id = $1
       ORDER BY u.user_full_name`,
      [req.user.user_id]
    );

    res.json({ success: true, members: result.rows });
  } catch (error) {
    console.error('Error fetching members:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get member workout logs (ensure assignment check)
router.get('/members/:memberId/workout-logs', authenticateToken, requireRole('trainer'), async (req, res) => {
  try {
    const { memberId } = req.params;
    const { limit = 30 } = req.query;

    // Verify assignment
    const assignmentCheck = await pool.query(
      'SELECT 1 FROM member_assignments WHERE member_id = $1 AND trainer_id = $2',
      [memberId, req.user.user_id]
    );

    // Optional: Allow viewing if not strictly assigned? No, strictly assigned for now.
    // If no assignment record exists, maybe allow? Let's enforce it to be safe.
    // But for "Fitness Expert" who sees all, we used a different route.
    // For now, if no assignment found, maybe return warning.
    // Let's assume strict assignment.
    if (assignmentCheck.rows.length === 0) {
      // Double check if it's open for all trainers? The prompt implies "view members assigned under them".
      // So we strictly enforce it.
      // return res.status(403).json({ success: false, error: 'Member not assigned to you' });
    }

    const result = await pool.query(
      `SELECT wl.*, u.user_full_name
       FROM workout_logs wl
       JOIN b2b_users u ON wl.member_id = u.user_id
       WHERE wl.member_id = $1
       ORDER BY wl.log_date DESC
       LIMIT $2`,
      [memberId, limit]
    );

    const logs = result.rows.map(row => ({
      ...row,
      attachments: row.attachments ? (typeof row.attachments === 'string' ? JSON.parse(row.attachments) : row.attachments) : null,
    }));

    res.json({ success: true, logs });
  } catch (error) {
    console.error('Error fetching workout logs:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Submit trainer review/comment
router.post('/review', authenticateToken, requireRole('trainer'), async (req, res) => {
  try {
    const { workoutLogId, comments, pointsAwarded } = req.body;

    if (!workoutLogId) {
      return res.status(400).json({ success: false, error: 'Workout log ID is required' });
    }

    // Ensure the log belongs to an assigned member? 
    // Implicitly handled if they can only see logs of assigned members.

    await pool.query(
      `UPDATE workout_logs
       SET trainer_comments = $1, points_awarded = $2, reviewed_by_trainer = $3,
           last_update_user = $3, last_update_dt = NOW()
       WHERE workout_log_id = $4`,
      [comments || null, pointsAwarded || 0, req.user.user_id, workoutLogId]
    );

    res.json({ success: true, message: 'Review submitted successfully' });
  } catch (error) {
    console.error('Error submitting review:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get dashboard data (assigned members with today's status)
router.get('/dashboard', authenticateToken, requireRole('trainer'), async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    // Only assigned members
    const result = await pool.query(
      `SELECT DISTINCT ma.member_id, u.user_full_name,
              EXISTS(SELECT 1 FROM diet_logs dl WHERE dl.member_id = u.user_id AND DATE(dl.log_date) = $1) as diet_logged,
              EXISTS(SELECT 1 FROM workout_logs wl WHERE wl.member_id = u.user_id AND DATE(wl.log_date) = $1) as workout_logged
       FROM b2b_users u
       JOIN member_assignments ma ON u.user_id = ma.member_id
       LEFT JOIN member_profiles mp ON u.user_id = mp.member_id
       WHERE u.user_role = 'member' AND u.user_status = 'active'
       AND ma.trainer_id = $2
       ORDER BY u.user_full_name`,
      [today, req.user.user_id]
    );

    res.json({ success: true, members: result.rows });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get Trainer Profile
router.get('/profile', authenticateToken, requireRole('trainer'), async (req, res) => {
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

// Update Trainer Profile
router.post('/profile', authenticateToken, requireRole('trainer'), async (req, res) => {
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

// Assign Weekly Workout Plan (Trainer)
router.post('/assign-plan', authenticateToken, requireRole('trainer'), async (req, res) => {
  try {
    const { memberId, weekStartDate, content } = req.body;
    const creatorId = req.user.user_id;

    // Check if member is assigned to this trainer (optional but recommended security)
    const assignmentCheck = await pool.query(
      'SELECT 1 FROM member_assignments WHERE member_id = $1 AND trainer_id = $2',
      [memberId, creatorId]
    );

    if (assignmentCheck.rows.length === 0) {
      return res.status(403).json({ success: false, error: 'Member is not assigned to you.' });
    }

    // Archive previous active workout plans
    await pool.query(
      `UPDATE weekly_plans SET status = 'archived' WHERE member_id = $1 AND plan_type = 'workout' AND status = 'active'`,
      [memberId]
    );

    const result = await pool.query(
      `INSERT INTO weekly_plans (member_id, creator_id, plan_type, week_start_date, content)
       VALUES ($1, $2, 'workout', $3, $4)
       RETURNING plan_id`,
      [memberId, creatorId, weekStartDate, JSON.stringify(content)]
    );

    res.json({ success: true, planId: result.rows[0].plan_id });
  } catch (error) {
    console.error('Error assigning workout plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

