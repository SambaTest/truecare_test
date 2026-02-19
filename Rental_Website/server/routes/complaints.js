const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all complaints
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.*, t.name as tenant_name, r.number as room_number 
            FROM complaints c 
            LEFT JOIN tenants t ON c.tenant_id = t.id 
            LEFT JOIN rooms r ON c.room_id = r.id 
            ORDER BY c.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get complaints by tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM complaints WHERE tenant_id = ? ORDER BY created_at DESC',
            [req.params.tenantId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create complaint
router.post('/', async (req, res) => {
    try {
        const { tenant_id, room_id, category, description, priority } = req.body;

        const [result] = await pool.query(
            'INSERT INTO complaints (tenant_id, room_id, category, description, priority, status) VALUES (?, ?, ?, ?, ?, "pending")',
            [tenant_id, room_id, category, description, priority || 'medium']
        );

        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update complaint status
router.put('/:id', async (req, res) => {
    try {
        const { status, priority } = req.body;

        let query = 'UPDATE complaints SET ';
        const values = [];
        const updates = [];

        if (status !== undefined) {
            updates.push('status = ?');
            values.push(status);
            if (status === 'resolved') {
                updates.push('resolved_at = NOW()');
            }
        }
        if (priority !== undefined) { updates.push('priority = ?'); values.push(priority); }

        query += updates.join(', ') + ' WHERE id = ?';
        values.push(req.params.id);

        await pool.query(query, values);
        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
