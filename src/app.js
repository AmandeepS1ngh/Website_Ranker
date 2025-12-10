const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { errorHandler } = require('./utils/errorHandler');
const competitorRoutes = require('./routes/competitorRoutes');

const app = express();

// Security Middleware
// Security Middleware
// app.use(helmet());
// app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});
app.use('/api', limiter);

// Body Parsing
app.use(express.json());
app.use(express.static('public')); // Serve frontend

// Routes
app.use('/api', competitorRoutes);

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});

// Error Handling
app.use(errorHandler);

module.exports = app;
