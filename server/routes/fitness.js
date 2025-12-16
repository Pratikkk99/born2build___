import express from 'express';
import pool from '../config/database.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

// Get fitness expert stats and all users
router.get('/dashboard-data', authenticateToken, requireRole('fitness_expert'), async (req, res) => {
    try {
        // 1. Get all users for the "Squad Builder"
        // Fetch members, trainers, diet_experts
        const usersResult = await pool.query(`
      SELECT user_id, user_full_name, user_email, user_role 
      FROM b2b_users 
      WHERE user_role IN ('member', 'trainer', 'diet_expert', 'diet')
      AND user_status = 'active'
      ORDER BY user_role, user_full_name
    `);

        // 2. Calculate Stats based on REAL data
        // Total Workouts Logged
        const workoutCountResult = await pool.query('SELECT COUNT(*) FROM workout_logs');

        // Active Programs (Members active in last 30 days)
        const activeMembersResult = await pool.query(`
      SELECT COUNT(DISTINCT member_id) 
      FROM workout_logs 
      WHERE log_date >= NOW() - INTERVAL '30 days'
    `);

        // Avg Client Progress (We'll use avg pts for now as a proxy or just hardcode if metric is complex)
        // Let's use average workout points per log as a "Quality Metric"
        const avgPointsResult = await pool.query('SELECT AVG(points_awarded) FROM workout_logs');

        // Get Trainers specifically with client counts (mapped via member_profiles theoretically, but we might not have direct linking yet, so we'll just count how many members exist vs trainers ratio or just list trainers)
        const trainersResult = await pool.query(`
      SELECT u.user_id as id, u.user_full_name as name, 
      (SELECT COUNT(*) FROM workout_logs wl WHERE wl.reviewed_by_trainer = u.user_id) as "reviewsCount"
      FROM b2b_users u
      WHERE u.user_role = 'trainer'
    `);

        // Format stats
        const stats = {
            totalWorkouts: parseInt(workoutCountResult.rows[0].count),
            activePrograms: parseInt(activeMembersResult.rows[0].count),
            avgClientProgress: parseFloat(avgPointsResult.rows[0].avg || 0).toFixed(1) + ' pts/log'
        };

        // Format users for selection
        const users = {
            trainers: usersResult.rows.filter(u => u.user_role === 'trainer'),
            members: usersResult.rows.filter(u => u.user_role === 'member'),
            dieticians: usersResult.rows.filter(u => u.user_role === 'diet_expert' || u.user_role === 'diet')
        };

        res.json({
            success: true,
            stats,
            users,
            realTrainers: trainersResult.rows
        });

    } catch (error) {
        console.error('Error fetching fitness dashboard data:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// ... existing code ...

// Get all members with assignments and simple progress
router.get('/assignments', authenticateToken, requireRole('fitness_expert'), async (req, res) => {
    try {
        // Fetch members with assignments
        const membersQuery = `
            SELECT 
                u.user_id, u.user_full_name, u.user_email,
                ma.trainer_id, ma.dietician_id,
                t.user_full_name as trainer_name,
                d.user_full_name as dietician_name
            FROM b2b_users u
            LEFT JOIN member_assignments ma ON u.user_id = ma.member_id
            LEFT JOIN b2b_users t ON ma.trainer_id = t.user_id
            LEFT JOIN b2b_users d ON ma.dietician_id = d.user_id
            WHERE u.user_role = 'member' AND u.user_status = 'active'
            ORDER BY u.user_full_name
        `;
        const membersResult = await pool.query(membersQuery);

        // Fetch all trainers and dieticians for dropdowns
        const staffQuery = `
            SELECT user_id, user_full_name, user_role 
            FROM b2b_users 
            WHERE user_role IN ('trainer', 'diet_expert', 'diet') AND user_status = 'active'
        `;
        const staffResult = await pool.query(staffQuery);

        // Calculate simple progress (e.g. total logs count) for each member
        // This could be optimized with a subquery or separate call if slow
        const members = await Promise.all(membersResult.rows.map(async (m) => {
            const progressRes = await pool.query(`
                SELECT 
                    (SELECT COUNT(*) FROM workout_logs WHERE member_id = $1) as workouts,
                    (SELECT COUNT(*) FROM diet_logs WHERE member_id = $1) as diets
                `, [m.user_id]);
            return {
                ...m,
                workouts: parseInt(progressRes.rows[0].workouts),
                diets: parseInt(progressRes.rows[0].diets)
            };
        }));

        res.json({
            success: true,
            members,
            trainers: staffResult.rows.filter(u => u.user_role === 'trainer'),
            dieticians: staffResult.rows.filter(u => u.user_role !== 'trainer')
        });

    } catch (error) {
        console.error('Error fetching assignments:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// Assign Weekly Workout Plan
router.post('/assign-plan', authenticateToken, requireRole('fitness_expert'), async (req, res) => {
    try {
        const { memberId, weekStartDate, content } = req.body;
        const creatorId = req.user.user_id;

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

// Assign Staff
router.post('/assign', authenticateToken, requireRole('fitness_expert'), async (req, res) => {
    const { memberId, trainerId, dieticianId } = req.body;
    try {
        await pool.query(`
            INSERT INTO member_assignments (member_id, trainer_id, dietician_id, updated_by)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (member_id) 
            DO UPDATE SET 
                trainer_id = COALESCE(EXCLUDED.trainer_id, member_assignments.trainer_id),
                dietician_id = COALESCE(EXCLUDED.dietician_id, member_assignments.dietician_id),
                updated_at = NOW(),
                updated_by = EXCLUDED.updated_by
        `, [memberId, trainerId || null, dieticianId || null, req.user.user_id]);

        res.json({ success: true, message: 'Assignment updated' });
    } catch (error) {
        console.error('Error assigning staff:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// Get Expert Profile
router.get('/profile', authenticateToken, async (req, res) => {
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

// Update Expert Profile
router.post('/profile', authenticateToken, async (req, res) => {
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

// Send WhatsApp Group Link (Notification)
router.post('/send-group-link', authenticateToken, requireRole('fitness_expert'), async (req, res) => {
    // ... existing code ...
    const { userIds, link } = req.body;

    if (!userIds || !Array.isArray(userIds) || userIds.length === 0 || !link) {
        return res.status(400).json({ success: false, error: 'Invalid recipients or link' });
    }

    try {
        const message = `You have been invited to a WhatsApp Group: ${link}`;

        // Prepare bulk insert
        const values = userIds.map(id => `(${id}, '${message}', '${link}', false, NOW())`).join(',');

        await pool.query(`
            INSERT INTO notifications (user_id, message, link, is_read, created_at)
            VALUES ${values}
        `);

        res.json({ success: true, message: 'Invites sent successfully' });
    } catch (error) {
        console.error('Error sending group invites:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

export default router;
