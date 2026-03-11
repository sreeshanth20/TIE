/**
 * TIE — Travel Intelligence Engine
 * Main Express Server
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const connectDB = require('./utils/db');

// Route imports
const authRoutes = require('./routes/auth');
const aiRoutes = require('./routes/ai');
const placesRoutes = require('./routes/places');
const tripsRoutes = require('./routes/trips');
const safetyRoutes = require('./routes/safety');

const app = express();

// ── Connect Database ──────────────────────────────────────
connectDB();

// ── Middleware ────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Rate limiting — protect AI endpoints
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30,
  message: { error: 'Too many AI requests. Please wait a moment.' }
});

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiLimiter, aiRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/trips', tripsRoutes);
app.use('/api/safety', safetyRoutes);

// ── Health Check ──────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'TIE — Travel Intelligence Engine',
    version: '2.0.0',
    timestamp: new Date().toISOString()
  });
});

// ── Global Error Handler ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[TIE Error]', err.stack);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ── Start Server ──────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌍 TIE Backend running on http://localhost:${PORT}`);
  console.log(`📡 Gemini AI: ${process.env.GEMINI_API_KEY ? '✓ Connected' : '✗ Missing key'}`);
  console.log(`📍 Places API: ${process.env.GOOGLE_PLACES_API_KEY ? '✓ Connected' : '✗ Missing key'}`);
});
