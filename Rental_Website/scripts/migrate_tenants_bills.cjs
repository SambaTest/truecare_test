const pool = require('../server/config/db');

async function migrate() {
    try {
        console.log('Starting migration...');

        const queries = [
            "ALTER TABLE tenants ADD COLUMN electricity_bill DECIMAL(10, 2) DEFAULT 0",
            "ALTER TABLE tenants ADD COLUMN water_bill DECIMAL(10, 2) DEFAULT 0",
            "ALTER TABLE tenants ADD COLUMN dustbin_bill DECIMAL(10, 2) DEFAULT 0",
            "ALTER TABLE tenants ADD COLUMN wifi_bill DECIMAL(10, 2) DEFAULT 0",
            "ALTER TABLE tenants ADD COLUMN additional_bill DECIMAL(10, 2) DEFAULT 0",
            "ALTER TABLE tenants ADD COLUMN additional_bill_note VARCHAR(255)"
        ];

        for (const query of queries) {
            try {
                await pool.query(query);
                console.log(`Executed: ${query}`);
            } catch (err) {
                // Ignore if column already exists
                if (err.code === 'ER_DUP_FIELDNAME') {
                    console.log(`Skipped (already exists): ${query}`);
                } else {
                    throw err;
                }
            }
        }

        console.log('Migration completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
