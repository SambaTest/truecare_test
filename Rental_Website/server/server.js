const express = require('express');
const cors = require('cors');
const pool = require('./config/db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
// Middleware to capture raw body for debugging
app.use(express.text({ type: 'application/json' }));
app.use((req, res, next) => {
    if (typeof req.body === 'string' && req.headers['content-type'] === 'application/json') {
        try {
            const rawBody = req.body;
            req.body = JSON.parse(rawBody);
        } catch (err) {
            console.error('JSON Parse Error:', err.message);
            console.error('Raw Body:', req.body);
            const fs = require('fs');
            fs.appendFileSync(path.join(__dirname, 'error_debug.log'), `[${new Date().toISOString()}] Malformed JSON: ${req.body}\n`);
            return res.status(400).json({ message: 'Malformed JSON', error: err.message });
        }
    }
    next();
});

// Import Routes
const authRoutes = require('./routes/auth');
const propertiesRoutes = require('./routes/properties');
const floorsRoutes = require('./routes/floors');
const roomsRoutes = require('./routes/rooms');
const tenantsRoutes = require('./routes/tenants');
const peopleRoutes = require('./routes/people');
const paymentsRoutes = require('./routes/payments');
const billsRoutes = require('./routes/bills');
const expensesRoutes = require('./routes/expenses');
const complaintsRoutes = require('./routes/complaints');
const approvalsRoutes = require('./routes/approvals');
const statsRoutes = require('./routes/stats');

// Use Routes
app.use('/api/auth', authRoutes);
app.use('/api/properties', propertiesRoutes);
app.use('/api/floors', floorsRoutes);
app.use('/api/rooms', roomsRoutes);
app.use('/api/tenants', tenantsRoutes);
app.use('/api/people', peopleRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/bills', billsRoutes);
app.use('/api/expenses', expensesRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/approvals', approvalsRoutes);
app.use('/api/stats', statsRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Crawl Up API is running!' });
});

// Initialize Scheduler
const initScheduler = require('./scheduler');
initScheduler();

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
