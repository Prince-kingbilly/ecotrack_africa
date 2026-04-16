import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import hpp from 'hpp';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';
import { connectDB } from './db/mongodb';
import { find as dbFind } from './db/mongodb-utils';
import authRoutes from './routes/auth';
import reportsRoutes from './routes/reports-mongodb';
import usersRoutes from './routes/users-mongodb';
import classifyRoutes from './routes/classify';
import adminRoutes from './routes/admin-mongodb';
import treesRoutes from './routes/trees-complete';
import treesInitRoutes from './routes/trees-init-data';
import userTreesRoutes from './routes/user-trees';
import treePublicRoutes from './routes/tree-public';
import publicRoutes from './routes/public';
import createAdminRoutes from './routes/create-admin';
import aiPollutionRoutes from './routes/ai-pollution-detection';
import { authMiddleware } from './middleware/auth';
import logger from './utils/logger';
import { errorHandler, notFound } from './middleware/errorHandler';

// Load environment variables with validation
const envPath = path.join(__dirname, '../.env');
dotenv.config({ path: envPath });

// Environment variables validation
const requiredEnvVars = ['JWT_SECRET', 'MONGODB_URI'];
const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error('❌ Missing required environment variables:', missingEnvVars.join(', '));
  process.exit(1);
}

// Debug environment (only in development)
if (process.env.NODE_ENV !== 'production') {
  console.log('🔑 Environment Variables:');
  console.log('🔑 JWT_SECRET:', process.env.JWT_SECRET ? 'Set' : 'NOT SET');
  console.log('🔑 PORT:', process.env.PORT);
  console.log('🔑 NODE_ENV:', process.env.NODE_ENV);
  console.log('🔑 MONGODB_URI:', process.env.MONGODB_URI ? process.env.MONGODB_URI.substring(0, 20) + '...' : 'NOT SET');
}

const app = express();
const PORT = process.env.PORT || 3002;
const isProduction = process.env.NODE_ENV === 'production';

// ==================== Security Middleware ====================

// Helmet for security headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.openai.com"],
    },
  },
  crossOriginEmbedderPolicy: !isProduction,
}));

// Compression for response payload
app.use(compression());

// Logging with Morgan
if (isProduction) {
  app.use(morgan('combined')); // Apache combined format
} else {
  app.use(morgan('dev')); // Dev format with colors
}

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req) => req.path === '/health' // Skip health checks
});

// Apply rate limiting to all routes except health
app.use('/api', limiter);

// Stricter rate limit for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true,
  message: 'Too many authentication attempts, please try again later.'
});

// CORS configuration
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:8081,http://localhost:8080,http://localhost:8082,http://localhost:3000')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

console.log('CORS allowed origins:', allowedOrigins);

app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser clients (no origin header) and same-origin requests
    if (!origin) {
      return callback(null, true);
    }

    // Direct match
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    // Support wildcard
    if (allowedOrigins.includes('*')) {
      return callback(null, true);
    }

    // In development, allow any origin
    if (!isProduction) {
      return callback(null, true);
    }

    console.warn('CORS rejected origin:', origin);
    return callback(new Error('CORS policy does not allow this origin'), false);
  },
  credentials: true,
  optionsSuccessStatus: 204,
  preflightContinue: false,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'Origin'],
  exposedHeaders: ['Content-Range', 'X-Content-Range'],
}));

// Prevent HTTP Parameter Pollution
app.use(hpp());

// Sanitize user input to prevent MongoDB injection
app.use(mongoSanitize());

// Parse cookies
app.use(cookieParser());

// Body parsing with size limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads with security headers
app.use('/uploads', express.static('./uploads', {
  maxAge: '30d',
  setHeaders: (res, path) => {
    res.setHeader('Cache-Control', 'public, max-age=2592000');
    res.setHeader('X-Content-Type-Options', 'nosniff');
  }
}));

// ==================== Request/Response Middleware ====================

// Request logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
    query: req.query,
    body: req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH' ? req.body : undefined
  });
  next();
});

// Response time tracking
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.debug(`${req.method} ${req.path} - ${res.statusCode} - ${duration}ms`);
  });
  next();
});

// ==================== Health Check Endpoint ====================

app.get('/health', async (req, res) => {
  try {
    const mongoose = require('mongoose');
    const dbState = mongoose.connection.readyState;
    const dbStatus = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting'
    };
    
    const isConnected = dbState === 1;
    
    const healthInfo = {
      status: isConnected ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      services: {
        database: {
          status: dbStatus[dbState],
          connected: isConnected
        },
        memory: {
          used: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
          total: Math.round(process.memoryUsage().heapTotal / 1024 / 1024)
        }
      },
      version: process.env.npm_package_version || '1.0.0'
    };
    
    if (isConnected) {
      res.status(200).json(healthInfo);
    } else {
      res.status(503).json(healthInfo);
    }
  } catch (error) {
    logger.error('Health check error:', error);
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      error: 'Service unavailable'
    });
  }
});

// Detailed health check (for monitoring)
app.get('/health/detailed', async (req, res) => {
  // Only allow in development or with admin key
  const adminKey = req.headers['x-admin-key'];
  if (isProduction && adminKey !== process.env.ADMIN_KEY) {
    return res.status(403).json({ error: 'Unauthorized' });
  }
  
  try {
    const mongoose = require('mongoose');
    const dbState = mongoose.connection.readyState;
    
    // Check database connection
    let dbInfo = { status: 'disconnected' };
    if (dbState === 1) {
      const db = mongoose.connection.db;
      const stats = await db.stats();
      dbInfo = {
        status: 'connected',
        collections: stats.collections,
        indexes: stats.indexes,
        dataSize: `${(stats.dataSize / 1024 / 1024).toFixed(2)} MB`,
        storageSize: `${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`
      };
    }
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
      database: dbInfo,
      memory: process.memoryUsage(),
      cpu: process.cpuUsage()
    });
  } catch (error) {
    res.status(500).json({ error: 'Health check failed' });
  }
});

// ==================== Routes ====================

// Apply auth rate limiting to specific routes
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);

// Public routes (no auth)
app.use('/api/public', publicRoutes);
app.use('/api/classify', classifyRoutes);
app.use('/api/ai', aiPollutionRoutes); // AI pollution detection routes
app.use('/api/trees/leaderboard-public', treesRoutes);
app.use('/api/trees-init', treesInitRoutes);
app.use('/api/create-admin', createAdminRoutes);
app.use('/api/tree', treePublicRoutes); // Public tree routes

// Protected routes (require auth)
app.use('/api/auth', authRoutes);
app.use('/auth', authRoutes); // Optional compatibility for old paths
app.use('/api/reports', authMiddleware, reportsRoutes);
app.use('/api/users', authMiddleware, usersRoutes);
app.use('/api/admin', authMiddleware, adminRoutes);
app.use('/api/trees', authMiddleware, treesRoutes);
app.use('/api/user', authMiddleware, userTreesRoutes); // User-specific routes

// ==================== API Documentation (optional) ====================

if (!isProduction) {
  app.get('/api/docs', (req, res) => {
    res.json({
      name: 'Tree Planting API',
      version: '1.0.0',
      endpoints: {
        auth: {
          'POST /api/auth/register': 'Register new user',
          'POST /api/auth/login': 'Login user',
          'POST /api/auth/logout': 'Logout user',
          'POST /api/auth/refresh-token': 'Refresh access token',
          'POST /api/auth/forgot-password': 'Request password reset',
          'POST /api/auth/reset-password': 'Reset password'
        },
        trees: {
          'POST /api/trees': 'Plant a new tree',
          'GET /api/trees': 'Get user trees',
          'GET /api/trees/total': 'Get tree statistics',
          'PATCH /api/trees/:id/update': 'Update tree',
          'POST /api/trees/:id/care': 'Mark tree care',
          'GET /api/trees/reminders': 'Get care reminders',
          'GET /api/trees/leaderboard': 'Get leaderboard',
          'GET /api/trees/impact': 'Get environmental impact'
        },
        users: {
          'GET /api/users/profile': 'Get user profile',
          'PATCH /api/users/profile': 'Update user profile',
          'GET /api/users/stats': 'Get user statistics'
        },
        public: {
          'GET /api/public/leaderboard': 'Public leaderboard',
          'GET /api/public/impact': 'Public impact stats'
        }
      }
    });
  });
}

// ==================== Error Handling ====================

// 404 handler for unmatched routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

// ==================== Graceful Shutdown ====================

const gracefulShutdown = async (signal: string) => {
  logger.info(`${signal} received. Starting graceful shutdown...`);
  
  try {
    const mongoose = require('mongoose');
    await mongoose.connection.close();
    logger.info('Database connection closed');
    
    process.exit(0);
  } catch (error) {
    logger.error('Error during graceful shutdown:', error);
    process.exit(1);
  }
};

// Listen for termination signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('UNHANDLED_REJECTION');
});

// ==================== Server Startup ====================

const startServer = async () => {
  try {
    // Connect to MongoDB
    await connectDB();
    logger.info('✅ MongoDB connected successfully');
    
    // Start server
    const server = app.listen(PORT, () => {
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
      logger.info(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🔒 CORS enabled for: ${allowedOrigins.join(', ')}`);
    });
    
    // Set server timeout
    server.timeout = 30000; // 30 seconds
    
  } catch (error) {
    logger.error('Server failed to start:', error);
    process.exit(1);
  }
};

// Start the server
startServer();

export default app;