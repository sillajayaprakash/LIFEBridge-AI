import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import incidentRoutes from './routes/incidentRoutes.js';
import resourceRoutes from './routes/resourceRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';
import { generalApiLimiter } from './middleware/rateLimit.js';

const app = express();

app.set('trust proxy', env.trustProxy);
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'LIFEBridge AI Backend',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api', generalApiLimiter);
app.use('/api/incidents', incidentRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/reports', reportRoutes);

app.use(errorHandler);

export default app;
