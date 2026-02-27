const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const cron = require('node-cron');

dotenv.config();

const app = express();

// CORS — must be before all routes
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:3000',
        process.env.FRONTEND_URL,
    ].filter(Boolean),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Handle preflight for all routes
app.options('*', cors());

// Security
app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// Logging
app.use(morgan('dev'));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/scholarships', require('./routes/scholarships'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/chatbot', require('./routes/chatbot'));
app.use('/api/admin', require('./routes/admin'));

// Health check — test this first
app.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'ScholarMatch API is running',
        time: new Date().toISOString(),
        env: process.env.NODE_ENV,
    });
});

// 404
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found: ' + req.method
            + ' ' + req.originalUrl,
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error('[ERROR]', err.stack);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error',
        ...(process.env.NODE_ENV === 'development' && {
            stack: err.stack
        }),
    });
});

// Cron — deadline checker daily 9am
cron.schedule('0 9 * * *', async () => {
    console.log('[CRON] Running deadline checker...');
    try {
        await require('./utils/deadlineChecker').run();
        console.log('[CRON] Deadline checker done');
    } catch (e) {
        console.error('[CRON] Error:', e.message);
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log('');
    console.log('ScholarMatch API running');
    console.log('Port:    ' + PORT);
    console.log('Mode:    ' + process.env.NODE_ENV);
    console.log('Health:  http://localhost:' + PORT + '/health');
    console.log('');
});
