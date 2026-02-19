const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Get all expenses
router.get('/', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM expenses ORDER BY date DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Get expenses by month
router.get('/month/:month', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM expenses WHERE DATE_FORMAT(date, "%Y-%m") = ? ORDER BY date DESC',
            [req.params.month]
        );
        res.json(rows);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Create expense
router.post('/', async (req, res) => {
    try {
        const { type, amount, date, notes, attachment_url } = req.body;

        const [result] = await pool.query(
            'INSERT INTO expenses (type, amount, date, notes, attachment_url) VALUES (?, ?, ?, ?, ?)',
            [type, amount, date, notes, attachment_url]
        );

        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Delete expense
router.delete('/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM expenses WHERE id = ?', [req.params.id]);
        res.json({ message: 'Expense deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
