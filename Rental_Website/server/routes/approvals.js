const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all approval requests
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT a.*, r.number as room_number 
            FROM approval_requests a 
            LEFT JOIN rooms r ON a.room_id = r.id 
            ORDER BY a.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get pending approvals
router.get('/pending', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT a.*, r.number as room_number 
            FROM approval_requests a 
            LEFT JOIN rooms r ON a.room_id = r.id 
            WHERE a.status = 'pending'
            ORDER BY a.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create approval request
router.post('/', async (req, res) => {
    try {
        const { type, room_id, requested_by, requested_by_name, data } = req.body;

        const [result] = await pool.query(
            'INSERT INTO approval_requests (type, room_id, requested_by, requested_by_name, data, status) VALUES (?, ?, ?, ?, ?, "pending")',
            [type, room_id, requested_by, requested_by_name, JSON.stringify(data)]
        );

        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update approval status (approve/reject)
router.put('/:id', async (req, res) => {
    try {
        const { status } = req.body;

        await pool.query('UPDATE approval_requests SET status = ? WHERE id = ?', [status, req.params.id]);

        // Log the action
        const [request] = await pool.query('SELECT * FROM approval_requests WHERE id = ?', [req.params.id]);
        if (request.length > 0) {
            await pool.query(
                'INSERT INTO audit_logs (action, entity, entity_id, user_name, details) VALUES (?, ?, ?, ?, ?)',
                [
                    status === 'approved' ? 'approval_approved' : 'approval_rejected',
                    'Approval',
                    req.params.id,
                    'Owner',
                    `${status === 'approved' ? 'Approved' : 'Rejected'} ${request[0].type} request from ${request[0].requested_by_name}`
                ]
            );
        }

        res.json({ id: req.params.id, status });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
