const pool = require('../config/db');

async function syncRents() {
    try {
        console.log('🔄 Syncing Room Rents with Active Tenants...');

        // efficient bulk update logic
        const [activeTenants] = await pool.query(`
            SELECT t.room_id, t.rent 
            FROM tenants t 
            WHERE t.status = 'active'
        `);

        console.log(`Found ${activeTenants.length} active tenants.`);

        let updatedCount = 0;
        for (const tenant of activeTenants) {
            if (tenant.room_id) {
                const [result] = await pool.query('UPDATE rooms SET rent = ? WHERE id = ?', [tenant.rent, tenant.room_id]);
                if (result.changedRows > 0) updatedCount++;
            }
        }

        console.log(`✅ Synced ${updatedCount} rooms with their tenant's rent.`);
        process.exit(0);
    } catch (err) {
        console.error('❌ Sync Failed:', err);
        process.exit(1);
    }
}

syncRents();
