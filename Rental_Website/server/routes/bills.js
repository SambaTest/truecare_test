const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all bills
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT b.*, r.number as room_number 
            FROM bills b 
            LEFT JOIN rooms r ON b.room_id = r.id 
            ORDER BY b.month DESC, b.room_id
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get bills by month
router.get('/month/:month', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT b.*, r.number as room_number 
            FROM bills b 
            LEFT JOIN rooms r ON b.room_id = r.id 
            WHERE b.month = ?
            ORDER BY b.room_id
        `, [req.params.month]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get bills by room
router.get('/room/:roomId', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM bills WHERE room_id = ? ORDER BY month DESC',
            [req.params.roomId]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create bill
router.post('/', async (req, res) => {
    try {
        const { room_id, month, electricity, water, wifi, dustbin, other } = req.body;
        const total = (electricity || 0) + (water || 0) + (wifi || 0) + (dustbin || 0) + (other || 0);

        const [result] = await pool.query(
            `INSERT INTO bills (room_id, month, electricity, water, wifi, dustbin, other, total, status) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
            [room_id, month, electricity || 0, water || 0, wifi || 0, dustbin || 0, other || 0, total]
        );

        res.status(201).json({
            id: result.insertId,
            room_id,
            month,
            electricity: electricity || 0,
            water: water || 0,
            wifi: wifi || 0,
            dustbin: dustbin || 0,
            other: other || 0,
            total,
            status: 'pending'  // Include status in response!
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Update bill
router.put('/:id', async (req, res) => {
    try {
        const { electricity, water, wifi, dustbin, other, status, paid_date } = req.body;

        let query = 'UPDATE bills SET ';
        const values = [];
        const updates = [];

        if (electricity !== undefined) { updates.push('electricity = ?'); values.push(electricity); }
        if (water !== undefined) { updates.push('water = ?'); values.push(water); }
        if (wifi !== undefined) { updates.push('wifi = ?'); values.push(wifi); }
        if (dustbin !== undefined) { updates.push('dustbin = ?'); values.push(dustbin); }
        if (other !== undefined) { updates.push('other = ?'); values.push(other); }
        if (status !== undefined) { updates.push('status = ?'); values.push(status); }
        if (paid_date !== undefined) { updates.push('paid_date = ?'); values.push(paid_date); }

        // Recalculate total if any amount changed
        if (electricity !== undefined || water !== undefined || wifi !== undefined || dustbin !== undefined || other !== undefined) {
            const [current] = await pool.query('SELECT * FROM bills WHERE id = ?', [req.params.id]);
            if (current.length > 0) {
                const bill = current[0];
                const total = (electricity ?? bill.electricity) + (water ?? bill.water) + (wifi ?? bill.wifi) + (dustbin ?? bill.dustbin) + (other ?? bill.other);
                updates.push('total = ?');
                values.push(total);
            }
        }

        query += updates.join(', ') + ' WHERE id = ?';
        values.push(req.params.id);

        await pool.query(query, values);
        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Mark bill as paid
router.put('/:id/pay', async (req, res) => {
    try {
        const billId = req.params.id;
        const paidDate = new Date().toISOString().split('T')[0];

        // Get bill details
        const [bills] = await pool.query('SELECT * FROM bills WHERE id = ?', [billId]);
        if (bills.length === 0) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        const bill = bills[0];

        // Update bill status to paid
        await pool.query(
            'UPDATE bills SET status = ?, paid_date = ? WHERE id = ?',
            ['paid', paidDate, billId]
        );

        // Create payment record for this bill
        await pool.query(
            `INSERT INTO payments (tenant_id, room_id, amount, month, status, mode, date, type) 
             VALUES ((SELECT id FROM tenants WHERE room_id = ? AND status = 'active' LIMIT 1), ?, ?, ?, 'paid', 'Cash', ?, 'bills')`,
            [bill.room_id, bill.room_id, bill.total, bill.month, paidDate]
        );

        res.json({
            message: 'Bill marked as paid',
            id: billId,
            status: 'paid',
            paid_date: paidDate
        });
    } catch (err) {
        console.error('Error marking bill as paid:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete bill
router.delete('/:id', async (req, res) => {
    try {
        const billId = req.params.id;

        // Get bill details first
        const [bills] = await pool.query('SELECT * FROM bills WHERE id = ?', [billId]);
        if (bills.length === 0) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        // Delete the bill itself
        await pool.query('DELETE FROM bills WHERE id = ?', [billId]);

        res.json({ message: 'Bill deleted successfully', id: billId });
    } catch (err) {
        console.error('Error deleting bill:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
