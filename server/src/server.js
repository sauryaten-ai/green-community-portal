
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import estimateRoutes from './routes/estimates.js';
import dashboardRoutes from './routes/dashboard.js';
import contentRoutes from './routes/content.js';
import adminRoutes from './routes/admin.js';
import passkeyRoutes from './routes/passkeys.js';

const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  'https://green-community-portal.netlify.app',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(helmet());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin not allowed by CORS'));
  }
}));

app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.use('/api/auth', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100
}), authRoutes);

app.use('/api/passkeys', passkeyRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/estimates', estimateRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/content', contentRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Renewable Energy Portal API'
  });
});

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    message: 'Something went wrong on the server.'
  });
});

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running on port ${port}`);
    });
  })
  .catch(error => {
    console.error('Startup failed:', error.message);
    process.exit(1);
  });
