const db = require('../config/db');
const { matchScholarships } = require('../utils/matchingEngine');
const { successResponse, errorResponse } = require('../utils/helpers');

exports.processMessage = async (req, res) => {
    try {
        const userId = req.user.id;
        const { message, language = 'en', fileData, fileMimeType } = req.body;

        if (!message || !message.trim()) {
            return errorResponse(res, 'Message is required', 400);
        }

        // Get student profile for context
        const [profiles] = await db.query(
            `SELECT sp.*, u.name
       FROM student_profiles sp
       JOIN users u ON sp.user_id = u.id
       WHERE sp.user_id = ?`,
            [userId]
        );

        const profile = profiles[0] || {};

        // Get top 5 matched scholarships for context
        let scholarshipContext = '';
        try {
            const { matchScholarships } =
                require('../utils/matchingEngine');
            const matched = await matchScholarships(userId);
            const top5 = matched.slice(0, 5);
            scholarshipContext = top5.map((s, i) =>
                (i + 1) + '. ' + s.name
                + ' - Rs.' + s.amount
                + ' - Deadline: ' + s.formatted_deadline
                + ' - ' + s.days_left + ' days left'
            ).join('\n');
        } catch (e) {
            scholarshipContext = 'No scholarships loaded';
        }

        const languageNames = {
            en: 'English',
            hi: 'Hindi',
            ta: 'Tamil',
            te: 'Telugu',
            kn: 'Kannada',
            ml: 'Malayalam',
            mr: 'Marathi',
            bn: 'Bengali',
            gu: 'Gujarati',
            pa: 'Punjabi',
        };

        const langName = languageNames[language] || 'English';

        const systemPrompt =
            'You are Sakhi, a warm and friendly scholarship'
            + ' guide for Indian college students. Always'
            + ' respond in ' + langName + '. Keep responses'
            + ' under 120 words. Be encouraging and simple.'
            + '\n\nStudent Profile:'
            + '\nName: ' + (profile.name || 'Student')
            + '\nCourse: ' + (profile.course || 'Not set')
            + '\nCaste: ' + (profile.caste_category || 'Not set')
            + '\nIncome: ' + (profile.family_income || 'Not set')
            + '\nCGPA: ' + (profile.cgpa || 'Not set')
            + '\nState: ' + (profile.home_state || 'Not set')
            + '\n\nTop Matched Scholarships:\n'
            + scholarshipContext;

        // Check if Gemini API key exists
        if (!process.env.GEMINI_API_KEY ||
            process.env.GEMINI_API_KEY === 'your_key_here') {

            // Smart fallback responses without API
            const fallbacks = {
                en: 'Hi! I am Sakhi. Based on your profile,'
                    + ' you have matched scholarships waiting.'
                    + ' Check your dashboard to see all'
                    + ' scholarships you qualify for!'
                    + ' Need help with documents? Just ask!',
                hi: 'नमस्ते! मैं Sakhi हूं। आपकी प्रोफ़ाइल के'
                    + ' आधार पर आपके लिए कई scholarships हैं।'
                    + ' Dashboard देखें और apply करें!',
                ta: 'வணக்கம்! நான் Sakhi. உங்கள் profile-க்கு'
                    + ' பல scholarships பொருந்துகின்றன.'
                    + ' Dashboard-ஐ பாருங்கள்!',
            };

            const reply = fallbacks[language]
                || fallbacks['en'];

            // Save to session
            await saveToSession(
                db, userId, language, message, reply
            );

            return successResponse(
                res, { reply }, 'Response generated'
            );
        }

        // Call Gemini API directly (using gemini-1.5-flash for better behavior)
        const geminiUrl =
            'https://generativelanguage.googleapis.com'
            + '/v1beta/models/gemini-2.0-flash:generateContent'
            + '?key=' + process.env.GEMINI_API_KEY;

        const parts = [{ text: message }];
        if (fileData && fileMimeType) {
            parts.push({
                inlineData: {
                    mimeType: fileMimeType,
                    data: fileData
                }
            });
        }

        const geminiBody = {
            contents: [
                { role: 'user', parts: [{ text: systemPrompt + '\n\nUser Message: ' + message }, ...parts.filter(p => !p.text)] }
            ],
            generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 200,
            },
        };

        const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(geminiBody),
        });

        const geminiData = await geminiRes.json();

        if (!geminiRes.ok) {
            throw new Error(geminiData?.error?.message || 'Gemini API error: ' + geminiRes.status);
        }

        const reply =
            geminiData?.candidates?.[0]
                ?.content?.parts?.[0]?.text
            || 'I found some scholarships for you!'
            + ' Check your dashboard for details.';

        // Save conversation to session
        await saveToSession(
            db, userId, language, message, reply
        );

        return successResponse(
            res, { reply }, 'Response generated'
        );

    } catch (err) {
        console.error('Chatbot error:', err);
        return successResponse(res, {
            reply: 'Error: ' + err.message
        }, 'Fallback response');
    }
};

// Helper to save chat session
const saveToSession = async (
    db, userId, language, userMsg, botReply
) => {
    try {
        const [sessions] = await db.query(
            `SELECT id, messages FROM chatbot_sessions
       WHERE user_id = ?
       ORDER BY updated_at DESC LIMIT 1`,
            [userId]
        );

        const newMessages = [
            { role: 'user', text: userMsg, time: new Date() },
            { role: 'bot', text: botReply, time: new Date() },
        ];

        if (sessions.length > 0) {
            const existing = JSON.parse(
                sessions[0].messages || '[]'
            );
            const updated = [...existing, ...newMessages]
                .slice(-40); // Keep last 40 messages only

            await db.query(
                `UPDATE chatbot_sessions
         SET messages = ?, language = ?,
             updated_at = NOW()
         WHERE id = ?`,
                [JSON.stringify(updated), language, sessions[0].id]
            );
        } else {
            await db.query(
                `INSERT INTO chatbot_sessions
         (user_id, language, messages)
         VALUES (?, ?, ?)`,
                [userId, language, JSON.stringify(newMessages)]
            );
        }
    } catch (e) {
        console.error('Session save error:', e.message);
    }
};

exports.getHistory = async (req, res) => {
    try {
        const [sessions] = await db.query(
            `SELECT messages, language FROM chatbot_sessions
             WHERE user_id = ?
             ORDER BY updated_at DESC LIMIT 1`,
            [req.user.id]
        );
        if (sessions.length > 0) {
            const parsed = JSON.parse(sessions[0].messages || '[]');
            return successResponse(res, { messages: parsed, language: sessions[0].language });
        }
        return successResponse(res, { messages: [], language: 'en' });
    } catch (err) {
        return errorResponse(res, 'Server error', 500);
    }
};

exports.clearHistory = async (req, res) => {
    try {
        await db.query('DELETE FROM chatbot_sessions WHERE user_id = ?', [req.user.id]);
        return successResponse(res, null, 'History cleared');
    } catch (err) {
        return errorResponse(res, 'Server error', 500);
    }
};
