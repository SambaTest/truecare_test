const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: 'Sambasiv@1',
    database: 'hyd_house'
};

async function fixData() {
    let connection;
    try {
        console.log('Connecting to database...');
        connection = await mysql.createConnection(dbConfig);

        console.log('Fixing room statuses...');

        // 1. Mark all rooms as vacant first (reset)
        // await connection.query("UPDATE rooms SET status = 'vacant'");
        // Actually, let's just mark occupied rooms based on active tenants.

        // Find all rooms that SHOULD be occupied
        const [activeTenants] = await connection.query("SELECT room_id FROM tenants WHERE status = 'active'");
        const occupiedRoomIds = activeTenants.map(t => t.room_id).filter(id => id);

        if (occupiedRoomIds.length > 0) {
            // Set these rooms to occupied
            const [updateResult] = await connection.query(`UPDATE rooms SET status = 'occupied' WHERE id IN (${occupiedRoomIds.join(',')})`);
            console.log(`Marked ${updateResult.affectedRows} rooms as occupied.`);
        }

        // Find all rooms that SHOULD be vacant (no active tenant)
        // Update rooms set status = 'vacant' where id not in occupiedRoomIds
        if (occupiedRoomIds.length > 0) {
            const [vacantResult] = await connection.query(`UPDATE rooms SET status = 'vacant' WHERE id NOT IN (${occupiedRoomIds.join(',')})`);
            console.log(`Marked ${vacantResult.affectedRows} rooms as vacant.`);
        } else {
            // If no active tenants, all rooms are vacant
            await connection.query("UPDATE rooms SET status = 'vacant'");
            console.log("Marked ALL rooms as vacant (no active tenants).");
        }

        console.log('Data consistency check complete.');

    } catch (err) {
        console.error('Error fixing data:', err);
    } finally {
        if (connection) await connection.end();
    }
}

fixData();
