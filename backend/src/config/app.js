const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');
const routes     = require('../routes/index');
const { errorHandler, notFound } = require('../middleware/error.middleware');
const { requestLogger } = require('../middleware/logger.middleware');

const app = express();

// ── Security Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || '*', credentials: true }));
// app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200, message: 'Too many requests' }));

// ── Body Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Logging ──────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use(requestLogger);

// ── Static Files ─────────────────────────────────────────────
app.use('/uploads', express.static('public/uploads'));

// ── Health Check ─────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', version: '2.0.0', timestamp: new Date() });
});

// ── API Routes ───────────────────────────────────────────────
app.use('/api/v1', routes);

// ── Error Handlers ───────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

module.exports = app;
