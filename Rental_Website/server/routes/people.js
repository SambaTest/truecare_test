const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all people
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, r.number as room_number 
            FROM people p 
            LEFT JOIN rooms r ON p.room_id = r.id 
            ORDER BY p.room_id, p.name
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get people by room
router.get('/room/:roomId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM people WHERE room_id = ? AND status = "active" ORDER BY is_primary DESC, name',
            [req.params.roomId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Add person
router.post('/', async (req, res) => {
    try {
        const { room_id, name, mobile, id_type, id_number, relation, is_primary, emergency_contact, move_in_date, occupation } = req.body;

        const [result] = await pool.query(
            `INSERT INTO people (room_id, name, mobile, id_type, id_number, relation, is_primary, emergency_contact, status, move_in_date, occupation) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
            [room_id, name, mobile, id_type, id_number, relation, is_primary || false, emergency_contact, move_in_date || new Date(), occupation || null]
        );

        // Update room status to 'occupied' when a person is added
        await pool.query(
            `UPDATE rooms SET status = 'occupied' WHERE id = ?`,
            [room_id]
        );

        res.status(201).json({ id: result.insertId, room_id, name, mobile, id_type, id_number, relation, is_primary, emergency_contact, status: 'active', roomStatusUpdated: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update person
router.put('/:id', async (req, res) => {
    try {
        const { name, mobile, id_type, id_number, relation, emergency_contact, status, occupation } = req.body;

        await pool.query(
            `UPDATE people SET name = ?, mobile = ?, id_type = ?, id_number = ?, relation = ?, emergency_contact = ?, status = ?, occupation = ? WHERE id = ?`,
            [name, mobile, id_type, id_number, relation, emergency_contact, status, occupation || null, req.params.id]
        );

        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Remove person
router.delete('/:id', async (req, res) => {
    try {
        await pool.query('UPDATE people SET status = "vacated" WHERE id = ?', [req.params.id]);
        res.json({ message: 'Person removed' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
