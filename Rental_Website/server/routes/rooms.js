const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all rooms
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT r.*, f.name as floor_name, p.name as property_name 
            FROM rooms r 
            LEFT JOIN floors f ON r.floor_id = f.id 
            LEFT JOIN properties p ON r.property_id = p.id 
            ORDER BY r.property_id, r.floor_id, r.number
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single room with tenant info
router.get('/:id', async (req, res) => {
    try {
        const [rooms] = await pool.query(`
            SELECT r.*, f.name as floor_name, p.name as property_name 
            FROM rooms r 
            LEFT JOIN floors f ON r.floor_id = f.id 
            LEFT JOIN properties p ON r.property_id = p.id 
            WHERE r.id = ?
        `, [req.params.id]);

        if (rooms.length === 0) {
            return res.status(404).json({ message: 'Room not found' });
        }

        // Get tenant for this room
        const [tenants] = await pool.query(
            'SELECT * FROM tenants WHERE room_id = ? AND status = "active"',
            [req.params.id]
        );

        // Get people for this room
        const [people] = await pool.query(
            'SELECT * FROM people WHERE room_id = ? AND status = "active"',
            [req.params.id]
        );

        res.json({
            ...rooms[0],
            tenant: tenants[0] || null,
            people
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create room
router.post('/', async (req, res) => {
    try {
        const { floor_id, property_id, number, type, rent, advance, status } = req.body;
        const [result] = await pool.query(
            'INSERT INTO rooms (floor_id, property_id, number, type, rent, advance, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [floor_id, property_id, number, type || '1BHK', rent, advance || 0, status || 'vacant']
        );
        res.status(201).json({ id: result.insertId, floor_id, property_id, number, type: type || '1BHK', rent, advance: advance || 0, status: status || 'vacant' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update room
router.put('/:id', async (req, res) => {
    try {
        const { number, type, rent, advance, status, last_vacated } = req.body;

        const values = [];
        const updates = [];

        if (number !== undefined) { updates.push('number = ?'); values.push(number); }
        if (type !== undefined) { updates.push('type = ?'); values.push(type); }
        if (rent !== undefined) { updates.push('rent = ?'); values.push(rent); }
        if (advance !== undefined) { updates.push('advance = ?'); values.push(advance); }
        if (status !== undefined) { updates.push('status = ?'); values.push(status); }
        if (last_vacated !== undefined) {
            updates.push('last_vacated = ?');
            // Convert ISO string to MySQL datetime format
            const dateValue = last_vacated ? new Date(last_vacated).toISOString().slice(0, 19).replace('T', ' ') : null;
            values.push(dateValue);
        }

        // Handle case where no updates are provided
        if (updates.length === 0) {
            return res.status(400).json({ message: 'No fields to update' });
        }

        const query = 'UPDATE rooms SET ' + updates.join(', ') + ' WHERE id = ?';
        values.push(req.params.id);

        console.log('Executing query:', query, 'with values:', values);
        await pool.query(query, values);

        // If marking as vacant, also update tenants and people
        if (status === 'vacant') {
            await pool.query(
                'UPDATE tenants SET status = "vacated" WHERE room_id = ?',
                [req.params.id]
            );
            await pool.query(
                'UPDATE people SET status = "vacated" WHERE room_id = ?',
                [req.params.id]
            );
        }

        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        console.error('Room update error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Delete room (CASCADE: deletes all related tenants, people, bills, payments, complaints)
router.delete('/:id', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const roomId = req.params.id;

        // Delete all related data
        await connection.query('DELETE FROM bills WHERE room_id = ?', [roomId]);
        await connection.query('DELETE FROM payments WHERE room_id = ?', [roomId]);
        await connection.query('DELETE FROM people WHERE room_id = ?', [roomId]);
        await connection.query('DELETE FROM tenants WHERE room_id = ?', [roomId]);
        await connection.query('DELETE FROM complaints WHERE room_id = ?', [roomId]);

        // Delete the room itself
        await connection.query('DELETE FROM rooms WHERE id = ?', [roomId]);

        await connection.commit();

        res.json({ message: 'Room and all related data deleted successfully' });
    } catch (err) {
        await connection.rollback();
        console.error('Room delete error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        connection.release();
    }
});

module.exports = router;
