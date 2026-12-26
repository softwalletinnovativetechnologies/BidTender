const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Route files
const authRoutes = require('./routes/authRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const companyRoutes = require('./routes/companyRoutes');
const tenderRoutes = require('./routes/tenderRoutes');
const bidRoutes = require('./routes/bidRoutes');
const taskApprovalRoutes = require('./routes/taskApprovalRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const adminRoutes = require('./routes/adminRoutes');
const winProbabilityRoutes = require('./routes/winProbabilityRoutes');
const winProbabilityAnalyticsRoutes = require('./routes/winProbabilityAnalyticsRoutes');


// Load env vars if not test
if (process.env.NODE_ENV !== 'test') {
  require('dotenv').config();
}

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000 // limit each IP to 1000 requests per windowMs for general API
});
app.use('/api/', limiter);

// Specific higher limit or skip for analytics endpoints if needed, or increased general max
const analyticsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000
});
app.use('/api/v1/analytics', analyticsLimiter);

// Mount routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/organizations', organizationRoutes);
app.use('/api/v1/company', companyRoutes);
app.use('/api/v1/tenders', tenderRoutes);
app.use('/api/v1/bids', bidRoutes);
app.use('/api/v1', taskApprovalRoutes);
app.use('/api/v1/analytics', analyticsRoutes);
app.use('/api/v1', adminRoutes);
app.use('/api/v1', winProbabilityRoutes);
app.use('/api/v1', winProbabilityAnalyticsRoutes);



// Root route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to BidTender (BidPilot) Backend API',
    version: '1.0.0'
  });
});

// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

let server;
if (process.env.NODE_ENV !== 'test') {
  connectDB().then(() => {
    server = app.listen(PORT, () => {
      console.log(`BidTender server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  });
}

module.exports = app;
