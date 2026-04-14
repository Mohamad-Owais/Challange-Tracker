import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import challengeRoutes from './routes/challengeRoutes.js';

// Load environment variables
dotenv.config();

const app = express();

// Allow one or multiple frontend origins via env (comma-separated)
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

// Middleware
app.use(cors({
  origin(origin, callback) {
    // Allow server-to-server tools or non-browser requests without Origin
    if (!origin) return callback(null, true);

    // If no allowlist configured, allow all (keeps local dev simple)
    if (allowedOrigins.length === 0) return callback(null, true);

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('CORS blocked for this origin'));
  }
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/challenges', challengeRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Challenge Tracker API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Database connection
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

// Start server
const PORT = Number(process.env.PORT) || 5000;
const MAX_PORT_ATTEMPTS = 5;

const startServer = async () => {
  await connectDB();

  const tryListen = (port, attemptsLeft) => {
    const server = app.listen(port, () => {
      console.log(`Server running on port ${port}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`Health check: http://localhost:${port}/api/health`);
    });

    server.on('error', (error) => {
      // If current port is busy, try next one so dev server keeps running
      if (error.code === 'EADDRINUSE' && attemptsLeft > 0) {
        const nextPort = port + 1;
        console.log(`Port ${port} is busy. Trying port ${nextPort}...`);
        tryListen(nextPort, attemptsLeft - 1);
        return;
      }

      console.error('Server failed to start:', error.message);
      process.exit(1);
    });
  };

  tryListen(PORT, MAX_PORT_ATTEMPTS);
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  // In development, keep server alive to make debugging easier
  if (process.env.NODE_ENV !== 'production') {
    return;
  }
  process.exit(1);
});
