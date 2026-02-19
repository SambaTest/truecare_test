/**
 * WhatsApp Notification Service (Mock)
 * 
 * In a real production environment, this would integrate with a provider 
 * like Twilio, Meta WhatsApp API, or other BSPs.
 */

const sendPaymentReminder = async (tenant) => {
    try {
        if (!tenant.mobile) return;

        console.log('\n📱 [MOCK WHATSAPP] Sending Payment Reminder 📱');
        console.log(`To: ${tenant.name} (${tenant.mobile})`);
        console.log(`Message: Dear ${tenant.name}, this is a gentle reminder that your rent payment of ₹${tenant.rent} is due tomorrow.`);
        console.log('---------------------------------------------------\n');

        // Simulate API latency
        await new Promise(resolve => setTimeout(resolve, 100));

        return { success: true, messageId: 'mock-msg-' + Date.now() };
    } catch (error) {
        console.error('Error sending WhatsApp reminder:', error);
        return { success: false, error: error.message };
    }
};

module.exports = {
    sendPaymentReminder
};
