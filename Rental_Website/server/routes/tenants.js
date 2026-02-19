const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all tenants
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.*, r.number as room_number 
            FROM tenants t 
            LEFT JOIN rooms r ON t.room_id = r.id 
            ORDER BY t.name
        `);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching tenants:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Get active tenants
router.get('/active', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.*, r.number as room_number 
            FROM tenants t 
            LEFT JOIN rooms r ON t.room_id = r.id 
            WHERE t.status = 'active'
            ORDER BY t.name
        `);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching active tenants:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Get tenant by id
router.get('/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT t.*, r.number as room_number, r.type as room_type, r.rent as room_rent
            FROM tenants t 
            LEFT JOIN rooms r ON t.room_id = r.id 
            WHERE t.id = ?
        `, [req.params.id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Tenant not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error('Error fetching tenant by id:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Create tenant
router.post('/', async (req, res) => {
    console.log('Incoming tenant data:', JSON.stringify(req.body, null, 2));
    try {
        const { name, email, mobile, id_type, id_number, room_id, move_in_date, lease_end, rent, rent_payment_date, advance_paid, occupation, number_of_people } = req.body;

        // Validation for mandatory fields
        if (!occupation || !rent || !rent_payment_date || advance_paid === undefined || advance_paid === null || !number_of_people) {
            return res.status(400).json({ message: 'Missing mandatory fields: Occupation, Rent, Rent Payment Date, Advance, Number of People' });
        }

        // Convert empty strings to null for date fields
        const moveInDateValue = move_in_date && move_in_date !== '' ? move_in_date : null;
        const leaseEndValue = lease_end && lease_end !== '' ? lease_end : null;

        const connection = await pool.getConnection(); // Get distinct connection
        await connection.beginTransaction();

        try {
            const [result] = await connection.query(
                `INSERT INTO tenants (name, email, mobile, id_type, id_number, room_id, move_in_date, lease_end, rent, rent_payment_date, advance_paid, occupation, number_of_people, electricity_bill, water_bill, dustbin_bill, wifi_bill, additional_bill, additional_bill_note, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
                [
                    name || null,
                    email || null,
                    mobile || null,
                    id_type || null,
                    id_number || null,
                    room_id || null,
                    moveInDateValue,
                    leaseEndValue,
                    rent || 0,
                    rent_payment_date || 5,
                    advance_paid || 0,
                    occupation || null,
                    number_of_people || 1,
                    req.body.electricity_bill || 0,
                    req.body.water_bill || 0,
                    req.body.dustbin_bill || 0,
                    req.body.wifi_bill || 0,
                    req.body.additional_bill || 0,
                    req.body.additional_bill_note || ''
                ]
            );

            // Update room status to occupied AND update the room's rent to match tenant's rent
            if (room_id) {
                await connection.query('UPDATE rooms SET status = "occupied", rent = ? WHERE id = ?', [rent, room_id]);
            }

            // Add primary tenant to people table
            await connection.query(
                `INSERT INTO people (room_id, name, mobile, id_type, id_number, relation, is_primary, move_in_date, occupation, status)
                 VALUES (?, ?, ?, ?, ?, 'Self', TRUE, ?, ?, 'active')`,
                [
                    room_id || null,
                    name || null,
                    mobile || null,
                    id_type || 'Aadhaar',
                    id_number || null,
                    moveInDateValue,
                    occupation || null
                ]
            );

            await connection.commit();
            res.status(201).json({ id: result.insertId, status: 'active', ...req.body });

        } catch (err) {
            await connection.rollback();
            throw err;
        } finally {
            connection.release();
        }
    } catch (err) {
        console.error('SERVER_ERROR [POST /api/tenants]:', err);
        const fs = require('fs');
        fs.appendFileSync(require('path').join(__dirname, '../error_debug.log'), `[${new Date().toISOString()}] POST /api/tenants Error: ${err.stack}\n`);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Update tenant
router.put('/:id', async (req, res) => {
    try {
        const { name, email, mobile, id_type, id_number, lease_end, rent, rent_payment_date, status, occupation, number_of_people } = req.body;

        await pool.query(
            `UPDATE tenants SET name = ?, email = ?, mobile = ?, id_type = ?, id_number = ?, lease_end = ?, rent = ?, rent_payment_date = ?, occupation = ?, number_of_people = ?, electricity_bill = ?, water_bill = ?, dustbin_bill = ?, wifi_bill = ?, additional_bill = ?, additional_bill_note = ?, status = ? WHERE id = ?`,
            [name, email, mobile, id_type, id_number, lease_end, rent, rent_payment_date, occupation, number_of_people, req.body.electricity_bill || 0, req.body.water_bill || 0, req.body.dustbin_bill || 0, req.body.wifi_bill || 0, req.body.additional_bill || 0, req.body.additional_bill_note || '', status, req.params.id]
        );

        // If rent is updated, update the room's rent too (if tenant is active)
        if (rent && status !== 'vacated') {
            const [rows] = await pool.query('SELECT room_id FROM tenants WHERE id = ?', [req.params.id]);
            if (rows.length > 0 && rows[0].room_id) {
                await pool.query('UPDATE rooms SET rent = ? WHERE id = ?', [rent, rows[0].room_id]);
            }
        }

        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        console.error('SERVER_ERROR [PUT /api/tenants/:id]:', err);
        const fs = require('fs');
        fs.appendFileSync(require('path').join(__dirname, '../error_debug.log'), `[${new Date().toISOString()}] PUT /api/tenants/${req.params.id} Error: ${err.stack}\n`);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Vacate tenant
router.put('/:id/vacate', async (req, res) => {
    try {
        const [tenants] = await pool.query('SELECT room_id FROM tenants WHERE id = ?', [req.params.id]);

        if (tenants.length > 0) {
            const roomId = tenants[0].room_id;

            // Update tenant status
            await pool.query('UPDATE tenants SET status = "vacated" WHERE id = ?', [req.params.id]);

            // Update room status
            await pool.query('UPDATE rooms SET status = "vacant", last_vacated = NOW() WHERE id = ?', [roomId]);

            // Vacate all people in room
            await pool.query('UPDATE people SET status = "vacated" WHERE room_id = ?', [roomId]);
        }

        res.json({ message: 'Tenant vacated successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete tenant (only vacated tenants can be deleted)
router.delete('/:id', async (req, res) => {
    try {
        // Check if tenant is vacated
        const [tenants] = await pool.query('SELECT status FROM tenants WHERE id = ?', [req.params.id]);

        if (tenants.length === 0) {
            return res.status(404).json({ message: 'Tenant not found' });
        }

        if (tenants[0].status !== 'vacated') {
            return res.status(400).json({ message: 'Only vacated tenants can be deleted. Please vacate the tenant first.' });
        }

        await pool.query('DELETE FROM tenants WHERE id = ?', [req.params.id]);
        res.json({ message: 'Tenant deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
