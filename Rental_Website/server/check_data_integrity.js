const pool = require('./config/db');

async function checkIntegrity() {
    let connection;
    try {
        console.log('Checking database integrity (v2)...');

        // 1. Check for Active Tenants in Vacant Rooms (ERROR)
        const [vacantWithTenants] = await pool.query(`
            SELECT t.id as tenant_id, t.name, t.room_id, r.number as room_number, r.status as room_status
            FROM tenants t
            JOIN rooms r ON t.room_id = r.id
            WHERE t.status = 'active' AND r.status = 'vacant'
        `);

        // 2. Check for Occupied Rooms with No Active Tenants (ERROR)
        const [occupiedNoTenants] = await pool.query(`
            SELECT r.id as room_id, r.number, r.status
            FROM rooms r
            LEFT JOIN tenants t ON r.id = t.room_id AND t.status = 'active'
            WHERE r.status = 'occupied' AND t.id IS NULL
        `);

        const [activeTenants] = await pool.query(`SELECT COUNT(*) as count FROM tenants WHERE status = 'active'`);
        const [occupiedRooms] = await pool.query(`SELECT COUNT(*) as count FROM rooms WHERE status = 'occupied'`);
        const [totalRooms] = await pool.query(`SELECT COUNT(*) as count FROM rooms`);

        console.log('--- Stats ---');
        console.log('Total Rooms: ' + totalRooms[0].count);
        console.log('Active Tenants: ' + activeTenants[0].count);
        console.log('Occupied Rooms (DB): ' + occupiedRooms[0].count);

        let hasErrors = false;

        if (vacantWithTenants.length > 0) {
            hasErrors = true;
            console.log('[CRITICAL] FIXING: Found Active Tenants in Vacant Rooms:');
            vacantWithTenants.forEach(t => console.log(` - Tenant: ${t.name}, Room: ${t.room_number}`));

            // Auto-fix
            for (const item of vacantWithTenants) {
                await pool.query('UPDATE rooms SET status = "occupied" WHERE id = ?', [item.room_id]);
            }
        }

        if (occupiedNoTenants.length > 0) {
            hasErrors = true;
            console.log('[CRITICAL] FIXING: Found Occupied Rooms with NO Tenants:');
            occupiedNoTenants.forEach(r => console.log(` - Room: ${r.number}`));

            // Auto-fix
            for (const item of occupiedNoTenants) {
                await pool.query('UPDATE rooms SET status = "vacant" WHERE id = ?', [item.room_id]);
            }
        }

        if (!hasErrors) {
            console.log('[OK] Database is consistent.');
        } else {
            console.log('[SUCCESS] All issues auto-fixed.');
        }

        process.exit(0);

    } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}

checkIntegrity();
