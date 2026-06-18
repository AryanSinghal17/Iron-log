import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './services/db.js';

// Route imports
import authRouter from './routes/auth.js';
import splitsRouter from './routes/splits.js';
import exercisesRouter from './routes/exercises.js';
import workoutsRouter from './routes/workouts.js';
import nutritionRouter from './routes/nutrition.js';
import metricsRouter from './routes/metrics.js';
import photosRouter from './routes/photos.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configurations
app.use(cors());

// Limit increased to allow base64 uploads for progress photos
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Log requests
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.path}`);
  next();
});

// Mounting API Routes
app.use('/api/auth', authRouter);
app.use('/api/splits', splitsRouter);
app.use('/api/exercises', exercisesRouter);
app.use('/api/workouts', workoutsRouter);
app.use('/api/nutrition', nutritionRouter);
app.use('/api/metrics', metricsRouter);
app.use('/api/photos', photosRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('[ERROR] Unhandled server error:', err);
  res.status(500).json({ message: 'Internal server error occurred' });
});

// Connect to database & start server
const startServer = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/iron_log';
  await connectDB(mongoUri);
  
  app.listen(PORT, () => {
    console.log(`===============================================`);
    console.log(`⚡ THE IRON LOG BACKEND IS RUNNING AT:`);
    console.log(`👉 http://localhost:${PORT}`);
    console.log(`===============================================`);
  });
};

startServer();
