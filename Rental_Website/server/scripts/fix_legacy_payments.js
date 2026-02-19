const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') }); // Load env if needed, usually hardcoded in db.js based on previous view

// Database config from server/config/db.js
const dbConfig = {
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'Sambasiv@1',
    database: 'hyd_house',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

async function migrateLegacyPayments() {
    let pool;
    try {
        pool = await mysql.createPool(dbConfig);
        console.log('✅ Connected to database');

        // 0. Ensure 'type' column exists in payments table
        try {
            await pool.query("ALTER TABLE payments ADD COLUMN type VARCHAR(50) DEFAULT 'rent'");
            console.log("✅ Added 'type' column to payments table");
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log("ℹ️ 'type' column already exists");
            } else {
                throw err;
            }
        }

        // 1. Get all paid bills
        const [paidBills] = await pool.query("SELECT * FROM bills WHERE status = 'paid'");
        console.log(`Found ${paidBills.length} paid bills`);

        let createdCount = 0;
        let skippedCount = 0;

        for (const bill of paidBills) {
            // 2. Check if a payment exists for this bill (matching room and month)
            // We check for type 'bills' or 'bill' just to be safe about legacy data
            const [existingPayments] = await pool.query(
                "SELECT * FROM payments WHERE room_id = ? AND month = ? AND (type = 'bills' OR type = 'bill')",
                [bill.room_id, bill.month]
            );

            if (existingPayments.length > 0) {
                skippedCount++;
                continue;
            }

            // 3. Find active tenant for this room to associate payment with
            // If no active tenant, try to find any tenant for that room? Maybe just active for now.
            const [tenants] = await pool.query(
                "SELECT id FROM tenants WHERE room_id = ? AND status = 'active' LIMIT 1",
                [bill.room_id]
            );

            let tenantId = null;
            if (tenants.length > 0) {
                tenantId = tenants[0].id;
            } else {
                console.warn(`⚠️ No active tenant found for Room ${bill.room_id}, skipping payment creation for Bill ID ${bill.id}`);
                continue;
            }

            // 4. Create proper payment record
            const paidDate = bill.paid_date ? new Date(bill.paid_date) : new Date(bill.created_at || new Date());

            await pool.query(
                `INSERT INTO payments (tenant_id, room_id, amount, month, status, mode, date, type) 
                 VALUES (?, ?, ?, ?, 'paid', 'Cash', ?, 'bills')`,
                [tenantId, bill.room_id, bill.total, bill.month, paidDate]
            );

            createdCount++;
            process.stdout.write('.');
        }

        console.log(`\n\n🎉 Migration Complete:`);
        console.log(`- Created ${createdCount} new payment records`);
        console.log(`- Skipped ${skippedCount} existing records`);

    } catch (err) {
        console.error('❌ Migration failed:', err);
    } finally {
        if (pool) await pool.end();
    }
}

migrateLegacyPayments();
