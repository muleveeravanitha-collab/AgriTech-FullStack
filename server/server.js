const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const { connectDB, isUsingMemoryDb } = require('./config/db');
const { seedIfEmpty } = require('./utils/seed');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');
const { sanitizeRequest } = require('./middleware/securityMiddleware');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const produceRoutes = require('./routes/produceRoutes');
const dealRoutes = require('./routes/dealRoutes');
const orderRoutes = require('./routes/orderRoutes');
const landRoutes = require('./routes/landRoutes');
const leaseRoutes = require('./routes/leaseRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const statsRoutes = require('./routes/statsRoutes');
const adminRoutes = require('./routes/adminRoutes');

function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );
  app.use(
    cors({
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(sanitizeRequest);
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'AgriTech API',
      memoryDbFallback: isUsingMemoryDb(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/produce', produceRoutes);
  app.use('/api/deals', dealRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/lands', landRoutes);
  app.use('/api/leases', leaseRoutes);
  app.use('/api/complaints', complaintRoutes);
  app.use('/api/stats', statsRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

async function startServer() {
  await connectDB();
  await seedIfEmpty();

  const app = createApp();
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`AgriTech server running on http://localhost:${port}`);
  });
}

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = { createApp, startServer };
