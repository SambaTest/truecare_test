const pool = require('../server/config/db');
const bcrypt = require('bcryptjs');

async function resetPassword() {
    try {
        console.log('Resetting owner password...');
        const hash = await bcrypt.hash('owner123', 10);
        await pool.query('UPDATE users SET password = ?, email = ? WHERE role = ?', [hash, 'owner@demo.com', 'owner']);
        console.log('Password updated successfully for owner@demo.com');
        process.exit(0);
    } catch (err) {
        console.error('Failed to reset password:', err);
        process.exit(1);
    }
}

resetPassword();
