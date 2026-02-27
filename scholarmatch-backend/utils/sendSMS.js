const twilio = require('twilio');

const sendSMS = async (optionsOrTo, messageArg) => {
    let options = {};
    if (typeof optionsOrTo === 'string') {
        options = { to: optionsOrTo, message: messageArg };
    } else {
        options = optionsOrTo;
    }

    if (!process.env.TWILIO_SID || !process.env.TWILIO_AUTH_TOKEN) {
        console.warn('⚠️ Twilio not configured. Skipping SMS to:', options.to);
        return;
    }

    try {
        const client = twilio(process.env.TWILIO_SID, process.env.TWILIO_AUTH_TOKEN);

        let body = options.message || options.text;

        if (options.scholarship) {
            body = `ScholarMatch: ${options.scholarship.name} deadline is ${options.scholarship.days} days away. Amount: Rs.${options.scholarship.amount}. Apply at scholarmatch.vercel.app`;
        }

        await client.messages.create({
            body: body,
            from: process.env.TWILIO_PHONE,
            to: options.to
        });
    } catch (err) {
        console.error('Error sending SMS:', err.message);
    }
};

module.exports = sendSMS;
