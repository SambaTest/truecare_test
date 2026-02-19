const pool = require('./config/db');

async function fixRoomStatuses() {
    try {
        console.log('Starting Room Status Sync...');

        // 1. Get all room IDs that have active tenants
        const [activeTenants] = await pool.query("SELECT DISTINCT room_id FROM tenants WHERE status = 'active'");
        const occupiedRoomIds = activeTenants.map(t => t.room_id).filter(id => id);

        console.log(`Found ${occupiedRoomIds.length} rooms with active tenants.`);

        if (occupiedRoomIds.length > 0) {
            // 2. Update these rooms to 'occupied'
            const [updateOccupied] = await pool.query(
                `UPDATE rooms SET status = 'occupied' WHERE id IN (?)`,
                [occupiedRoomIds]
            );
            console.log(`Updated ${updateOccupied.changedRows} rooms to 'occupied'. (Matched ${updateOccupied.affectedRows})`);
        }

        // 3. Update all OTHER rooms to 'vacant'
        // If there are no occupied rooms, correct all to vacant logic safely
        let vacantQuery = "UPDATE rooms SET status = 'vacant'";
        const vacantParams = [];

        if (occupiedRoomIds.length > 0) {
            vacantQuery += " WHERE id NOT IN (?)";
            vacantParams.push(occupiedRoomIds);
        }

        const [updateVacant] = await pool.query(vacantQuery, vacantParams);
        console.log(`Updated ${updateVacant.changedRows} rooms to 'vacant'. (Matched ${updateVacant.affectedRows})`);

        console.log('Room Status Sync Complete.');
        process.exit(0);
    } catch (err) {
        console.error('Error syncing room statuses:', err);
        process.exit(1);
    }
}

fixRoomStatuses();
