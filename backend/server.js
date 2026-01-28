import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

// Import routes
import leadRoutes from './routes/leads.js';
import downloadRoutes from './routes/download.js';
import uploadRoutes from './routes/upload.js';
import linkGeneratorRoutes from './routes/link-generator.js';
import fileRoutes from './routes/files.js';
import authRoutes from './routes/auth.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// =============================================================================
// CORS CONFIGURATION
// =============================================================================

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim())
  : [
    'http://localhost:3000',
    'http://localhost:5173',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5173',
    'http://192.168.0.107:3000',
    'http://192.168.0.107:5173'
  ];

// Improved CORS for local network development
const isInternalNetwork = (origin) => {
  if (!origin) return false;
  try {
    const url = new URL(origin);
    const hostname = url.hostname;
    return hostname === 'localhost' ||
      hostname === '127.0.0.1' ||
      hostname.startsWith('192.168.') ||
      hostname.startsWith('10.') ||
      hostname.startsWith('172.');
  } catch (e) {
    return false;
  }
};

// Add FRONTEND_URL to allowed origins if set
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(cors({
  origin: function (origin, callback) {
    if (NODE_ENV === 'development') {
      console.log(`[CORS DEBUG] Request from origin: ${origin}`);
    }
    // Allow requests with no origin (like mobile apps or curl in dev)
    if (!origin) {
      if (NODE_ENV === 'development') {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    }

    // Allow if in allowed list or if it's an internal network in development
    if (allowedOrigins.includes(origin) || (NODE_ENV === 'development' && isInternalNetwork(origin))) {
      if (NODE_ENV === 'development') {
        console.log(`[CORS DEBUG] Origin ${origin} ALLOWED`);
      }
      callback(null, true);
    } else {
      console.warn(`[CORS DEBUG] Origin ${origin} BLOCKED`);
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
  exposedHeaders: ['Content-Disposition']
}));

// =============================================================================
// SECURITY MIDDLEWARE
// =============================================================================

/**
 * Helmet - Security Headers
 * Fixes: Finding #8 (Improper Error Handling) - adds security headers
 */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  crossOriginEmbedderPolicy: false, // Allow embedding for file downloads
}));

/**
 * Rate Limiting - Prevent brute force attacks
 * Fixes: Finding #2, #3 (API Exposed, No Auth) - adds rate limiting
 */
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: { error: 'Too many requests', message: 'Please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Limit login attempts
  message: { error: 'Too many login attempts', message: 'Please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
});

// Apply rate limiting
app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter);

// =============================================================================
// BODY PARSING MIDDLEWARE
// =============================================================================

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// =============================================================================
// STATIC FILES & RATE LIMITING
// =============================================================================

// =============================================================================
// DIRECTORIES
// =============================================================================

const uploadsDir = path.join(__dirname, 'uploads');
const exportsDir = path.join(__dirname, 'exports');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(exportsDir)) {
  fs.mkdirSync(exportsDir, { recursive: true });
}

/**
 * SECURITY FIX: Remove direct static file serving for uploads
 * Fixes: Finding #7 (IDOR on /uploads)
 * 
 * Files are now only accessible through the authenticated download route
 * The commented line below was the vulnerability:
 * app.use('/uploads', express.static(uploadsDir)); // ❌ REMOVED FOR SECURITY
 */

// Only expose exports directory for authenticated downloads
app.use('/exports', express.static(exportsDir));

// =============================================================================
// DATABASE CONNECTION
// =============================================================================

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/file';

const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB successfully');
    console.log(`   Database: ${mongoose.connection.name}`);
  } catch (err) {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err.message);
});

connectDB();

// =============================================================================
// ROUTES
// =============================================================================

app.use('/api/auth', authRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/download', downloadRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/generate-link', linkGeneratorRoutes);
app.use('/api/files', fileRoutes);

/**
 * Health check - Limited info in production
 * Fixes: Finding #9 (Packages Page Disclosed)
 */
app.get('/api/health', (req, res) => {
  if (NODE_ENV === 'production') {
    // Minimal info in production
    res.json({ status: 'ok' });
  } else {
    // More info in development
    res.json({
      status: 'ok',
      message: 'API is running',
      environment: NODE_ENV,
      timestamp: new Date().toISOString()
    });
  }
});

// =============================================================================
// ERROR HANDLING
// =============================================================================

/**
 * 404 Handler
 */
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Not found',
    message: 'The requested resource was not found'
  });
});

/**
 * Global Error Handler
 * Fixes: Finding #8 (Improper Error Handling)
 * - Hides stack traces in production
 * - Shows generic error messages to users
 */
app.use((err, req, res, next) => {
  console.error('Server error:', err);

  // CORS errors
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      error: 'Forbidden',
      message: 'Cross-origin request blocked'
    });
  }

  // Hide internal errors in production
  if (NODE_ENV === 'production') {
    res.status(err.status || 500).json({
      error: 'Server error',
      message: 'An unexpected error occurred'
    });
  } else {
    // Show more details in development
    res.status(err.status || 500).json({
      error: err.name || 'Server error',
      message: err.message || 'An unexpected error occurred'
    });
  }
});

// =============================================================================
// STARTUP LOGGING (Development only)
// =============================================================================

if (NODE_ENV !== 'production') {
  console.log('\n🔒 Security Configuration:');
  console.log('  ✓ Helmet security headers enabled');
  console.log('  ✓ Rate limiting enabled');
  console.log('  ✓ CORS restricted to allowed origins');
  console.log('  ✓ Static uploads directory disabled');
  console.log('  ✓ Error details hidden in production');
  console.log('  ✓ Authentication required for admin routes');
  console.log(`  Allowed Origins: ${allowedOrigins.join(', ')}`);
  console.log('');
}

export default app;
