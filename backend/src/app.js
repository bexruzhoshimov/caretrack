const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const authRoutes      = require('./routes/auth');
const doctorRoutes    = require('./routes/doctors');
const patientRoutes   = require('./routes/patients');
const illnessRoutes   = require('./routes/illnesses');
const dashboardRoutes = require('./routes/dashboard');

const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Security — CSP off so inline <script> in HTML pages works
app.use(helmet({ contentSecurityPolicy: false }));

// CORS — allow every origin (dev mode)
app.use(cors({ origin: (_origin, cb) => cb(null, true), credentials: true }));

// Body parsers
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ── API routes ────────────────────────────────────────────────
app.get('/api/health', (_req, res) =>
  res.json({ status: 'ok', service: 'caretrack-mrms-api', timestamp: new Date().toISOString() })
);
app.use('/api/auth',      authRoutes);
app.use('/api/doctors',   doctorRoutes);
app.use('/api/patients',  patientRoutes);
app.use('/api/illnesses', illnessRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 only for /api/* — non-API routes fall through to static
app.use('/api', (_req, res) => {
  res.status(404).json({ error: true, message: 'API route not found.', status: 404 });
});

// ── Serve HTML frontend (must come AFTER /api routes) ─────────
const FRONTEND = path.resolve(__dirname, '../../frontend');
app.use(express.static(FRONTEND));

// Fallback: any non-matched route → index.html (SPA style)
app.get('*', (_req, res) => {
  res.sendFile(path.join(FRONTEND, 'index.html'));
});

// Global error handler
app.use(errorHandler);

module.exports = app;
