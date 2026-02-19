const pool = require('./config/db');

async function checkProperties() {
    try {
        const [rows] = await pool.query('SELECT * FROM properties');
        console.log('--- Properties ---');
        rows.forEach(p => console.log(`ID: ${p.id}, Name: ${p.name}`));

        const [roomStats] = await pool.query('SELECT property_id, COUNT(*) as count, SUM(CASE WHEN status="occupied" THEN 1 ELSE 0 END) as occupied FROM rooms GROUP BY property_id');
        console.log('--- Room Stats per Property ---');
        roomStats.forEach(s => console.log(`Property ID: ${s.property_id}, Total: ${s.count}, Occupied: ${s.occupied}`));

        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkProperties();
