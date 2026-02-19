const cron = require('node-cron');
const pool = require('./config/db');
const { sendPaymentReminder } = require('./services/whatsappService');

/**
 * Initialize Daily Scheduler
 * Runs every day at 9:00 AM
 */
const initScheduler = () => {
    // Schedule task for 9:00 AM daily
    // cron format: minute hour day-of-month month day-of-week
    cron.schedule('0 9 * * *', async () => {
        console.log('⏰ Running Daily Rent Payment Reminder Job...');

        try {
            // Find tenants whose rent payment date is TOMORROW
            // We use SQL logic to determine "Tomorrow's Day of Month"
            const [tenants] = await pool.query(`
                SELECT * FROM tenants 
                WHERE status = 'active'
                AND rent_payment_date = DAY(DATE_ADD(CURDATE(), INTERVAL 1 DAY))
            `);

            if (tenants.length > 0) {
                console.log(`Creating reminders for ${tenants.length} tenants...`);

                for (const tenant of tenants) {
                    await sendPaymentReminder(tenant);
                }
            } else {
                console.log('No rent payments due tomorrow.');
            }

        } catch (error) {
            console.error('❌ Scheduler Error:', error);
        }
    });

    console.log('🗓️  Daily Payment Reminder Scheduler Initialized (Runs at 09:00 AM)');
};

module.exports = initScheduler;
