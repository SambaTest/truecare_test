const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get dashboard stats
router.get('/', async (req, res) => {
    try {
        const currentMonth = new Date().toISOString().slice(0, 7);

        // Room stats
        const [roomStats] = await pool.query(`
            SELECT 
                COUNT(*) as totalRooms,
                SUM(CASE WHEN status = 'occupied' THEN 1 ELSE 0 END) as occupiedRooms,
                SUM(CASE WHEN status = 'vacant' THEN 1 ELSE 0 END) as vacantRooms
            FROM rooms
        `);

        // Payment stats for current month
        const [paymentStats] = await pool.query(`
            SELECT 
                SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) as collectedRent,
                SUM(CASE WHEN status = 'partial' THEN amount ELSE 0 END) as partialRent
            FROM payments 
            WHERE month = ?
        `, [currentMonth]);

        // Total expected rent
        const [rentExpected] = await pool.query(`
            SELECT SUM(rent) as totalExpected 
            FROM tenants 
            WHERE status = 'active'
        `);

        const collected = parseFloat(paymentStats[0].collectedRent || 0) + parseFloat(paymentStats[0].partialRent || 0);
        const pending = parseFloat(rentExpected[0].totalExpected || 0) - collected;

        res.json({
            totalRooms: roomStats[0].totalRooms || 0,
            occupiedRooms: roomStats[0].occupiedRooms || 0,
            vacantRooms: roomStats[0].vacantRooms || 0,
            collectedRent: collected,
            pendingRent: pending > 0 ? pending : 0
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get audit logs
router.get('/audit-logs', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add audit log
router.post('/audit-logs', async (req, res) => {
    try {
        const { action, entity, entity_id, user_name, details } = req.body;

        const [result] = await pool.query(
            'INSERT INTO audit_logs (action, entity, entity_id, user_name, details) VALUES (?, ?, ?, ?, ?)',
            [action, entity, entity_id, user_name, details]
        );

        res.status(201).json({ id: result.insertId });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get notices
router.get('/notices', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM notices ORDER BY date DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get settings
router.get('/settings', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM settings LIMIT 1');
        res.json(rows[0] || { rent_due_date: 5, late_fee: 100, notifications: true });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update settings
router.put('/settings', async (req, res) => {
    try {
        const { rent_due_date, late_fee, notifications } = req.body;

        await pool.query(
            'UPDATE settings SET rent_due_date = ?, late_fee = ?, notifications = ? WHERE id = 1',
            [rent_due_date, late_fee, notifications]
        );

        res.json({ rent_due_date, late_fee, notifications });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
