const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all properties
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM properties ORDER BY id');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Get single property
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM properties WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'Property not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create property
router.post('/', async (req, res) => {
    try {
        const { name, address, type } = req.body;
        const [result] = await pool.query(
            'INSERT INTO properties (name, address, type) VALUES (?, ?, ?)',
            [name, address, type || 'Residential']
        );
        res.status(201).json({ id: result.insertId, name, address, type });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Update property
router.put('/:id', async (req, res) => {
    try {
        const { name, address, type } = req.body;
        await pool.query(
            'UPDATE properties SET name = ?, address = ?, type = ? WHERE id = ?',
            [name, address, type, req.params.id]
        );
        res.json({ id: req.params.id, name, address, type });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete property (CASCADE: deletes all floors, rooms, and related data)
router.delete('/:id', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        const propertyId = req.params.id;

        // Get all rooms under this property
        const [rooms] = await connection.query(
            'SELECT id FROM rooms WHERE property_id = ?',
            [propertyId]
        );

        // Delete related data for each room
        for (const room of rooms) {
            await connection.query('DELETE FROM bills WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM payments WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM people WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM tenants WHERE room_id = ?', [room.id]);
            await connection.query('DELETE FROM complaints WHERE room_id = ?', [room.id]);
        }

        // Delete all rooms under this property
        await connection.query('DELETE FROM rooms WHERE property_id = ?', [propertyId]);

        // Delete all floors under this property
        await connection.query('DELETE FROM floors WHERE property_id = ?', [propertyId]);

        // Delete the property itself
        await connection.query('DELETE FROM properties WHERE id = ?', [propertyId]);

        await connection.commit();

        res.json({
            message: 'Property and all related data deleted successfully',
            deletedRooms: rooms.length
        });
    } catch (err) {
        await connection.rollback();
        console.error('Property delete error:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    } finally {
        connection.release();
    }
});

module.exports = router;
