const pool = require('./config/db');

async function checkAndUpdateSchema() {
    try {
        console.log('Using shared DB pool...');

        // 1. Check/Add 'number_of_people' to tenants
        // Use 'pool.query' directly
        try {
            const [columns1] = await pool.query("SHOW COLUMNS FROM tenants LIKE 'number_of_people'");
            if (columns1.length === 0) {
                console.log("Adding 'number_of_people' column to tenants table...");
                await pool.query("ALTER TABLE tenants ADD COLUMN number_of_people INT DEFAULT 1");
                console.log("Added 'number_of_people'.");
            } else {
                console.log("'number_of_people' already exists.");
            }
        } catch (e) { console.error("Error checking number_of_people:", e.message); }

        // 2. Check/Add 'occupation' to tenants
        try {
            const [columns2] = await pool.query("SHOW COLUMNS FROM tenants LIKE 'occupation'");
            if (columns2.length === 0) {
                console.log("Adding 'occupation' column to tenants table...");
                await pool.query("ALTER TABLE tenants ADD COLUMN occupation VARCHAR(255)");
                console.log("Added 'occupation'.");
            } else {
                console.log("'occupation' already exists.");
            }
        } catch (e) { console.error("Error checking occupation:", e.message); }

        // 3. Check/Add 'occupation' to people
        try {
            const [columns3] = await pool.query("SHOW COLUMNS FROM people LIKE 'occupation'");
            if (columns3.length === 0) {
                console.log("Adding 'occupation' column to people table...");
                await pool.query("ALTER TABLE people ADD COLUMN occupation VARCHAR(255)");
                console.log("Added 'occupation'.");
            } else {
                console.log("'occupation' in people table already exists.");
            }
        } catch (e) { console.error("Error checking people occupation:", e.message); }

        console.log("Schema check completed.");

    } catch (err) {
        console.error('Schema update failed:', err);
    } finally {
        process.exit(0);
    }
}

checkAndUpdateSchema();
