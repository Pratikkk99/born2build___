import express from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Get unread notifications
router.get('/', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        const result = await pool.query(`
            SELECT * FROM notifications 
            WHERE user_id = $1 
            ORDER BY created_at DESC 
            LIMIT 20
        `, [userId]); // Showing last 20

        res.json({ success: true, notifications: result.rows });
    } catch (error) {
        console.error('Error getting notifications:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

// Mark as read
router.post('/mark-read/:id', authenticateToken, async (req, res) => {
    try {
        const userId = req.user.user_id;
        const notificationId = req.params.id;

        await pool.query(`
            UPDATE notifications 
            SET is_read = true 
            WHERE notification_id = $1 AND user_id = $2
        `, [notificationId, userId]);

        res.json({ success: true });
    } catch (error) {
        console.error('Error marking notification read:', error);
        res.status(500).json({ success: false, error: 'Internal server error' });
    }
});

export default router;
