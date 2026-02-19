const { sendPaymentReminder } = require('../server/services/whatsappService');

// Mock tenant
const mockTenant = {
    name: 'Test Tenant',
    mobile: '9999999999',
    rent: 15000,
    rent_payment_date: new Date().getDate() + 1 // Tomorrow
};

async function testReminder() {
    console.log('🧪 Testing WhatsApp Reminder Service...');
    const result = await sendPaymentReminder(mockTenant);

    if (result.success) {
        console.log('✅ Reminder Sent Successfully!');
    } else {
        console.error('❌ Failed to send reminder:', result.error);
    }
}

testReminder();
