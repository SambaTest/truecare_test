const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all floors
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM floors ORDER BY property_id, number');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get floors by property
router.get('/property/:propertyId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM floors WHERE property_id = ? ORDER BY number',
            [req.params.propertyId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create floor
router.post('/', async (req, res) => {
    try {
        const { property_id, name, number } = req.body;
        const [result] = await pool.query(
            'INSERT INTO floors (property_id, name, number) VALUES (?, ?, ?)',
            [property_id, name, number || 0]
        );
        res.status(201).json({ id: result.insertId, property_id, name, number });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update floor
router.put('/:id', async (req, res) => {
    try {
        const { name, number } = req.body;
        await pool.query(
            'UPDATE floors SET name = ?, number = ? WHERE id = ?',
            [name, number, req.params.id]
        );
        res.json({ id: req.params.id, name, number });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete floor (CASCADE: deletes all rooms under this floor and their related data)
router.delete('/:id', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const floorId = req.params.id;

        // Get all rooms under this floor
        const [rooms] = await connection.query(
            'SELECT id FROM rooms WHERE floor_id = ?',
            [floorId]
        );

        // Delete related data for each room
        for (const room of rooms) {
            await connection.query('DELETE FROM bills WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM payments WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM people WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM tenants WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM complaints WHERE room_id = ?', [room.id]);
        }

        // Delete all rooms under this floor
        await connection.query('DELETE FROM rooms WHERE floor_id = ?', [floorId]);

        // Delete the floor itself
        await connection.query('DELETE FROM floors WHERE id = ?', [floorId]);

        await connection.commit();

        res.json({
            message: 'Floor and all related data deleted successfully',
            deletedRooms: rooms.length
        });
    } catch (err) {
        await connection.rollback();
        console.error('Floor delete error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        connection.release();
    }
});

module.exports = router;
