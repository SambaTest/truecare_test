const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all payments
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, t.name as tenant_name, r.number as room_number 
            FROM payments p 
            LEFT JOIN tenants t ON p.tenant_id = t.id 
            LEFT JOIN rooms r ON p.room_id = r.id 
            ORDER BY p.date DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get payments by month
router.get('/month/:month', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT p.*, t.name as tenant_name, r.number as room_number 
            FROM payments p 
            LEFT JOIN tenants t ON p.tenant_id = t.id 
            LEFT JOIN rooms r ON p.room_id = r.id 
            WHERE p.month = ?
            ORDER BY p.date DESC
        `, [req.params.month]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get payments by tenant
router.get('/tenant/:tenantId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM payments WHERE tenant_id = ? ORDER BY month DESC',
            [req.params.tenantId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create payment
router.post('/', async (req, res) => {
    try {
        const { tenant_id, room_id, amount, month, status, mode, date } = req.body;
        console.log('DEBUG POST PAYMENT:', req.body);

        // Validation: Check Rent Limit
        const [tenantRows] = await pool.query('SELECT rent FROM tenants WHERE id = ?', [tenant_id]);
        if (tenantRows.length > 0) {
            const tempRent = parseFloat(tenantRows[0].rent);
            console.log('DEBUG RENT:', tempRent);

            // Check existing payments
            const [existing] = await pool.query('SELECT amount, status FROM payments WHERE tenant_id = ? AND month = ?', [tenant_id, month]);
            let currentPaid = 0;
            if (existing.length > 0 && existing[0].status !== 'pending') {
                currentPaid = parseFloat(existing[0].amount);
            }
            console.log('DEBUG CURRENT PAID:', currentPaid, 'NEW AMOUNT:', amount);

            if (parseFloat(amount) > tempRent) {
                console.log('DEBUG BLOCKING OVERPAYMENT');
                return res.status(400).json({ message: `Payment amount (${amount}) exceeds total rent (${tempRent})` });
            }
        } else {
            console.log('DEBUG TENANT NOT FOUND FOR ID:', tenant_id);
        }

        const [result] = await pool.query(
            `INSERT INTO payments (tenant_id, room_id, amount, month, status, mode, date) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [tenant_id, room_id, amount, month, status || 'paid', mode || 'Cash', date || new Date()]
        );

        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update payment
router.put('/:id', async (req, res) => {
    try {
        const { amount, status, mode, date } = req.body;

        // Validation: Check Rent Limit
        const [paymentRows] = await pool.query('SELECT tenant_id FROM payments WHERE id = ?', [req.params.id]);
        if (paymentRows.length > 0) {
            const tenantId = paymentRows[0].tenant_id;
            const [tenantRows] = await pool.query('SELECT rent FROM tenants WHERE id = ?', [tenantId]);
            if (tenantRows.length > 0) {
                const tempRent = parseFloat(tenantRows[0].rent);
                // For Update, `amount` is the NEW TOTAL amount (set by frontend).
                if (parseFloat(amount) > tempRent) {
                    return res.status(400).json({ message: `Payment amount (${amount}) exceeds total rent (${tempRent})` });
                }
            }
        }

        await pool.query(
            'UPDATE payments SET amount = ?, status = ?, mode = ?, date = ? WHERE id = ?',
            [amount, status, mode, date, req.params.id]
        );

        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Generate monthly rent entries
router.post('/generate/:month', async (req, res) => {
    try {
        const month = req.params.month;

        // Get active tenants
        const [tenants] = await pool.query('SELECT * FROM tenants WHERE status = "active"');

        let created = 0;
        for (const tenant of tenants) {
            // Check if payment already exists
            const [existing] = await pool.query(
                'SELECT id FROM payments WHERE tenant_id = ? AND month = ?',
                [tenant.id, month]
            );

            if (existing.length === 0) {
                await pool.query(
                    'INSERT INTO payments (tenant_id, room_id, amount, month, status, mode) VALUES (?, ?, ?, ?, "pending", "Cash")',
                    [tenant.id, tenant.room_id, tenant.rent || 0, month]
                );
                created++;
            }
        }

        res.json({ message: `Generated ${created} rent entries for ${month}` });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// Delete payment
router.delete('/:id', async (req, res) => {
    try {
        const paymentId = req.params.id;

        // Check if payment exists
        const [payments] = await pool.query('SELECT * FROM payments WHERE id = ?', [paymentId]);
        if (payments.length === 0) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        // Delete the payment
        await pool.query('DELETE FROM payments WHERE id = ?', [paymentId]);

        res.json({ message: 'Payment deleted successfully', id: paymentId });
    } catch (err) {
        console.error('Error deleting payment:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
