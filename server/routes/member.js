import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get member profile
router.get('/profile', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;

    const result = await pool.query(
      `SELECT mp.*, u.user_full_name, u.user_email, u.user_phone
       FROM member_profiles mp
       JOIN b2b_users u ON mp.member_id = u.user_id
       WHERE mp.member_id = $1`,
      [memberId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Member profile not found' });
    }

    res.json({ success: true, profile: result.rows[0] });
  } catch (error) {
    console.error('Error fetching member profile:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Complete onboarding
router.post('/onboarding', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { age, height, weight, medicalConditions, dietPreference, goal } = req.body;

    await pool.query(
      `UPDATE member_profiles
       SET age = $1, height_cm = $2, weight_start = $3, medical_notes = $4,
           diet_pref = $5, goal = $6, onboarding_completed = 1,
           last_update_user = $7, last_update_dt = NOW()
       WHERE member_id = $8`,
      [age, height, weight, medicalConditions || null, dietPreference, goal, memberId, memberId]
    );

    res.json({ success: true, message: 'Onboarding completed' });
  } catch (error) {
    console.error('Error completing onboarding:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Submit diet log
router.post('/diet-log', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { logDate, meals, deviationFlag, attachmentUrl, notes } = req.body;

    const result = await pool.query(
      `INSERT INTO diet_logs (member_id, log_date, meals, deviation_flag, attachment_url, dietitian_comments, last_update_user, last_update_dt, points_awarded)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), $8)
       RETURNING diet_log_id`,
      [
        memberId,
        logDate || new Date(),
        JSON.stringify(meals || {}),
        deviationFlag || false,
        attachmentUrl ? JSON.stringify(attachmentUrl) : null,
        notes || null,
        memberId,
        5 // Award 5 points for diet log
      ]
    );

    res.json({ success: true, log: { diet_log_id: result.rows[0].diet_log_id, points: 5 } });
  } catch (error) {
    console.error('Error submitting diet log:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get diet logs
router.get('/diet-logs', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { limit = 30 } = req.query;

    const result = await pool.query(
      `SELECT diet_log_id, log_date, meals, deviation_flag, attachment_url,
              dietitian_comments, nutrition_score, reviewed_by_dietitian, points_awarded
       FROM diet_logs
       WHERE member_id = $1
       ORDER BY log_date DESC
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

// Submit workout log
router.post('/workout-log', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { logDate, completedFlag, energyLevel, injuryReport, attachments, notes } = req.body;

    const result = await pool.query(
      `INSERT INTO workout_logs (member_id, log_date, completed_flag, energy_level, injury_report, attachments, trainer_comments, last_update_user, last_update_dt, points_awarded)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), $9)
       RETURNING workout_log_id`,
      [
        memberId,
        logDate || new Date(),
        completedFlag !== undefined ? completedFlag : true,
        energyLevel || null,
        injuryReport || null,
        attachments ? JSON.stringify(attachments) : null,
        notes || null,
        memberId,
        10 // Award 10 points for workout log
      ]
    );

    res.json({ success: true, log: { workout_log_id: result.rows[0].workout_log_id, points: 10 } });
  } catch (error) {
    console.error('Error submitting workout log:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get workout logs
router.get('/workout-logs', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { limit = 30 } = req.query;

    const result = await pool.query(
      `SELECT workout_log_id, log_date, completed_flag, energy_level, injury_report,
              attachments, trainer_comments, reviewed_by_trainer, points_awarded
       FROM workout_logs
       WHERE member_id = $1
       ORDER BY log_date DESC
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

// Get progress data
router.get('/progress', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;

    // Get weight data from check-ins (if weekly_checkins table exists) or from member profile
    const profileResult = await pool.query(
      'SELECT weight_start, program_start_date FROM member_profiles WHERE member_id = $1',
      [memberId]
    );

    // Get diet logs for adherence
    const dietLogsResult = await pool.query(
      `SELECT log_date, deviation_flag, nutrition_score, points_awarded
       FROM diet_logs
       WHERE member_id = $1
       ORDER BY log_date DESC
       LIMIT 30`,
      [memberId]
    );

    // Get workout logs for energy level
    const workoutLogsResult = await pool.query(
      `SELECT log_date, energy_level, completed_flag, points_awarded
       FROM workout_logs
       WHERE member_id = $1
       ORDER BY log_date DESC
       LIMIT 30`,
      [memberId]
    );

    // Get expert feedback from recent logs
    const recentFeedbackResult = await pool.query(
      `SELECT 'Diet' as type, log_date, dietitian_comments as comments, nutrition_score as score
       FROM diet_logs
       WHERE member_id = $1 AND dietitian_comments IS NOT NULL
       UNION ALL
       SELECT 'Workout' as type, log_date, trainer_comments as comments, NULL as score
       FROM workout_logs
       WHERE member_id = $1 AND trainer_comments IS NOT NULL
       ORDER BY log_date DESC
       LIMIT 5`,
      [memberId]
    );

    res.json({
      success: true,
      weightData: profileResult.rows.length > 0 ? [{
        date: profileResult.rows[0].program_start_date,
        weight: profileResult.rows[0].weight_start,
      }] : [],
      adherenceData: dietLogsResult.rows.map(row => ({
        date: row.log_date,
        adherence: row.deviation_flag ? 0 : 100,
        score: row.nutrition_score,
      })),
      energyData: workoutLogsResult.rows.map(row => ({
        date: row.log_date,
        energy: row.energy_level,
      })),
      checkInData: [], // Could fetch from member_checkins if needed
      feedback: recentFeedbackResult.rows,
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get member dashboard stats
router.get('/stats', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;

    // 1. Calculate Total Points
    const pointsResult = await pool.query(`
      SELECT
        (SELECT COALESCE(SUM(points_awarded), 0) FROM workout_logs WHERE member_id = $1) +
        (SELECT COALESCE(SUM(points_awarded), 0) FROM diet_logs WHERE member_id = $1) as total_points
    `, [memberId]);
    const points = parseInt(pointsResult.rows[0].total_points) || 0;

    // 2. Calculate Streak
    // Get all unique dates from both logs
    const datesResult = await pool.query(`
      SELECT DISTINCT date(log_date) as log_date
      FROM (
        SELECT log_date FROM workout_logs WHERE member_id = $1
        UNION ALL
        SELECT log_date FROM diet_logs WHERE member_id = $1
      ) as all_logs
      ORDER BY log_date DESC
    `, [memberId]);

    const dates = datesResult.rows.map(r => new Date(r.log_date).toISOString().split('T')[0]);

    let streak = 0;
    if (dates.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

      // Streak logic: must have logged today OR yesterday to keep it alive
      if (dates[0] === today || dates[0] === yesterday) {
        streak = 1;
        // Count consecutive days backwards
        for (let i = 0; i < dates.length - 1; i++) {
          const curr = new Date(dates[i]);
          const next = new Date(dates[i + 1]);
          const diffProps = Math.abs(curr - next);
          const diffDays = Math.ceil(diffProps / (1000 * 60 * 60 * 24));

          if (diffDays === 1) {
            streak++;
          } else {
            break;
          }
        }
      }
    }

    // 3. Today's Status
    const todayDate = new Date().toISOString().split('T')[0];
    const dietCheck = await pool.query(
      `SELECT diet_log_id FROM diet_logs WHERE member_id = $1 AND date(log_date) = $2`,
      [memberId, todayDate]
    );
    const workoutCheck = await pool.query(
      `SELECT workout_log_id FROM workout_logs WHERE member_id = $1 AND date(log_date) = $2`,
      [memberId, todayDate]
    );

    res.json({
      success: true,
      points,
      streak,
      todayStatus: {
        diet: dietCheck.rows.length > 0 ? 'done' : 'pending',
        workout: workoutCheck.rows.length > 0 ? 'done' : 'pending',
        checkIn: 'due' // Logic for check-in could be added here if needed
      }
    });

  } catch (error) {
    console.error('Error fetching member stats:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Submit weekly check-in
router.post('/check-in', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { dailyStatus, weight, mood, energyLevel, waterIntake, notes } = req.body;
    // Note: photoUrl would be handled if uploading logic existed

    await pool.query(
      `INSERT INTO member_checkins (member_id, checkin_date, weight, mood, energy_level, water_intake, notes)
       VALUES ($1, CURRENT_DATE, $2, $3, $4, $5, $6)`,
      [memberId, weight, mood, energyLevel, waterIntake, notes]
    );

    // Also update current weight in member_profiles
    if (weight) {
      await pool.query('UPDATE member_profiles SET weight_start = $1 WHERE member_id = $2', [weight, memberId]);
    }

    res.json({ success: true, message: 'Check-in submitted' });
  } catch (error) {
    console.error('Error submitting check-in:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get check-in history
router.get('/check-ins', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { limit = 30 } = req.query;

    const result = await pool.query(
      `SELECT checkin_id, checkin_date, weight, mood, energy_level, water_intake, notes
       FROM member_checkins
       WHERE member_id = $1
       ORDER BY checkin_date DESC
       LIMIT $2`,
      [memberId, limit]
    );

    res.json({ success: true, logs: result.rows });
  } catch (error) {
    console.error('Error fetching check-ins:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Submit Weekly Check-in
router.post('/check-in', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { weight, mood, energy, water, notes, photos } = req.body;

    const result = await pool.query(
      `INSERT INTO member_checkins (member_id, weight, mood, energy_level, water_intake, notes, photos)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING checkin_id`,
      [memberId, weight, mood, energy, water, notes, JSON.stringify(photos || [])]
    );

    res.json({ success: true, checkin_id: result.rows[0].checkin_id });
  } catch (error) {
    console.error('Error submitting check-in:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Get Weekly Plan (Diet or Workout)
router.get('/weekly-plan', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const memberId = req.user.user_id;
    const { type } = req.query; // 'diet' or 'workout'

    const result = await pool.query(
      `SELECT * FROM weekly_plans 
       WHERE member_id = $1 AND plan_type = $2 AND status = 'active'
       ORDER BY created_at DESC LIMIT 1`,
      [memberId, type]
    );

    res.json({ success: true, plan: result.rows[0] || null });
  } catch (error) {
    console.error('Error fetching weekly plan:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});
router.get('/team', authenticateToken, requireRole('member'), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ma.*,
              t.user_full_name as trainer_name, t.user_email as trainer_email,
              tp.bio as trainer_bio, tp.specialties as trainer_specialties,
              d.user_full_name as dietician_name, d.user_email as dietician_email,
              dp.bio as dietician_bio, dp.specialties as dietician_specialties
       FROM member_assignments ma
       LEFT JOIN b2b_users t ON ma.trainer_id = t.user_id
       LEFT JOIN user_profiles_ext tp ON t.user_id = tp.user_id
       LEFT JOIN b2b_users d ON ma.dietician_id = d.user_id
       LEFT JOIN user_profiles_ext dp ON d.user_id = dp.user_id
       WHERE ma.member_id = $1`,
      [req.user.user_id]
    );

    if (result.rows.length === 0) {
      return res.json({ success: true, team: null, message: "No assignments yet." });
    }

    res.json({ success: true, team: result.rows[0] });
  } catch (error) {
    console.error('Error fetching team:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

export default router;

