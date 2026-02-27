const nodemailer = require('nodemailer');

const sendEmail = async (options) => {
    if (!process.env.EMAIL_USER) {
        console.warn('⚠️ EMAIL_USER not configured. Skipping email sent to:', options.to);
        return;
    }

    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });

    let htmlContent = options.html;

    // Fallback to text if neither is provided
    if (!htmlContent && !options.text && options.scholarship) {
        htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 8px; overflow: hidden;">
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; border-bottom: 3px solid #FF6B35;">
                <h1 style="margin: 0; font-size: 24px;">
                    <span style="color: #333;">Scholar</span><span style="color: #FF6B35;">Match</span>
                </h1>
            </div>
            
            <div style="padding: 30px 20px;">
                <p style="font-size: 16px; color: #333; margin-top: 0;">${options.message || 'You have a new notification!'}</p>
                
                <div style="background-color: #fff4f0; padding: 20px; border-radius: 8px; margin: 25px 0;">
                    <h2 style="margin: 0 0 10px; color: #333; font-size: 18px;">${options.scholarship.name}</h2>
                    <p style="margin: 5px 0; color: #555;"><strong>Amount:</strong> ${options.scholarship.amount}</p>
                    <p style="margin: 5px 0; color: #555;"><strong>Deadline:</strong> ${options.scholarship.deadline}</p>
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <a href="${options.scholarship.apply_link || process.env.FRONTEND_URL}" style="background-color: #FF6B35; color: white; text-decoration: none; padding: 12px 30px; border-radius: 6px; font-weight: bold; font-size: 16px; display: inline-block;">Apply Now</a>
                </div>
            </div>
            
            <div style="background-color: #f8f9fa; padding: 20px; text-align: center; font-size: 12px; color: #888;">
                <p style="margin: 0;">ScholarMatch — No Student Left Behind</p>
                <p style="margin: 10px 0 0;">If you're having trouble clicking the button, copy and paste the URL into your web browser.</p>
            </div>
        </div>
        `;
    } else if (options.text && !htmlContent) {
        htmlContent = `<p>${options.text.replace(/\n/g, '<br>')}</p>`;
    }

    const message = {
        from: `${process.env.EMAIL_FROM_NAME || 'ScholarMatch'} <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: htmlContent
    };

    try {
        await transporter.sendMail(message);
    } catch (err) {
        console.error('Error sending email:', err.message);
    }
};

module.exports = sendEmail;
