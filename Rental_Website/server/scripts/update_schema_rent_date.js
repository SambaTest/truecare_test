const pool = require('../config/db');

async function updateSchema() {
    try {
        console.log('🔄 Checking properties table for rent_payment_date column...');

        // Check if column exists
        const [columns] = await pool.query(`
            SHOW COLUMNS FROM tenants LIKE 'rent_payment_date'
        `);

        if (columns.length > 0) {
            console.log('⚠️ Column rent_payment_date already exists.');
        } else {
            // Add column
            await pool.query(`
                ALTER TABLE tenants 
                ADD COLUMN rent_payment_date INT DEFAULT 5 AFTER rent
            `);
            console.log('✅ Added rent_payment_date column to tenants table.');
        }

        process.exit(0);
    } catch (err) {
        console.error('❌ Error updating schema:', err);
        process.exit(1);
    }
}

updateSchema();
