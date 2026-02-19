const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const JWT_SECRET = 'crawlup_secret_key_2024';

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password, role } = req.body;

        const [users] = await pool.query(
            'SELECT * FROM users WHERE email = ? AND role = ?',
            [email, role]
        );

        if (users.length === 0) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const user = users[0];

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Get tenant info if tenant role
        let tenantInfo = null;
        if (role === 'tenant' && user.tenant_id) {
            const [tenants] = await pool.query(
                'SELECT t.*, r.number as room_number FROM tenants t LEFT JOIN rooms r ON t.room_id = r.id WHERE t.id = ?',
                [user.tenant_id]
            );
            if (tenants.length > 0) {
                tenantInfo = tenants[0];
            }
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role, tenantId: user.tenant_id },
            JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                tenantId: user.tenant_id,
                tenant: tenantInfo
            }
        });
    } catch (err) {
        console.error('Login error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Register (for new tenants)
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, role, tenantId } = req.body;

        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.query(
            'INSERT INTO users (name, email, password, role, tenant_id) VALUES (?, ?, ?, ?, ?)',
            [name, email, hashedPassword, role || 'tenant', tenantId]
        );

        res.status(201).json({ id: result.insertId, message: 'User registered' });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Verify token
router.get('/verify', async (req, res) => {
    try {
        const token = req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ valid: false });
        }

        const decoded = jwt.verify(token, JWT_SECRET);
        res.json({ valid: true, user: decoded });
    } catch (err) {
        res.status(401).json({ valid: false });
    }
});

module.exports = router;
