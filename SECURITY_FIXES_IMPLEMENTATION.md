# 🔒 Security Fixes - Quick Implementation Guide

## Quick Start: Install Required Packages

```bash
cd backend
npm install jsonwebtoken express-rate-limit helmet csurf validator file-type winston
npm install --save-dev @types/jsonwebtoken
```

---

## 1. Authentication Middleware (CRITICAL)

**File:** `backend/middleware/auth.js`

```javascript
import jwt from 'jsonwebtoken';

export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Optional: Admin check
export const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ error: 'Admin access required' });
  }
};
```

**Update routes:**
```javascript
// backend/routes/leads.js
import { authenticate, isAdmin } from '../middleware/auth.js';

// Protect all leads routes
router.get('/', authenticate, isAdmin, async (req, res) => {
  // Only admins can view leads
});

router.get('/export', authenticate, isAdmin, async (req, res) => {
  // Only admins can export
});
```

---

## 2. Rate Limiting (HIGH PRIORITY)

**File:** `backend/middleware/rateLimiter.js`

```javascript
import rateLimit from 'express-rate-limit';

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per IP
  message: 'Too many requests, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

export const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 submissions per hour
  message: 'Too many form submissions, please try again later.',
});

export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // 10 uploads per hour
  message: 'Upload limit exceeded, please try again later.',
});
```

**Apply in server.js:**
```javascript
import { apiLimiter, formLimiter, uploadLimiter } from './middleware/rateLimiter.js';

app.use('/api/', apiLimiter);
app.use('/api/leads', formLimiter);
app.use('/api/upload', uploadLimiter);
```

---

## 3. File Upload Validation (CRITICAL)

**Update:** `backend/routes/upload.js`

```javascript
import multer from 'multer';
import path from 'path';
import { fileTypeFromFile } from 'file-type';
import fs from 'fs';

const allowedMimeTypes = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation'
];

const allowedExtensions = ['.pdf', '.doc', '.docx', '.ppt', '.pptx'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    
    // Validate extension
    if (!allowedExtensions.includes(ext)) {
      return cb(new Error('Invalid file extension'));
    }
    
    cb(null, uniqueSuffix + ext);
  }
});

const upload = multer({ 
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mimeType = file.mimetype;
    
    if (!allowedMimeTypes.includes(mimeType) || !allowedExtensions.includes(ext)) {
      return cb(new Error('Invalid file type. Only PDF, DOC, DOCX, PPT, PPTX allowed.'));
    }
    cb(null, true);
  }
});

router.post('/', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Validate actual file content (not just extension)
    try {
      const fileType = await fileTypeFromFile(req.file.path);
      
      if (!fileType || !allowedMimeTypes.includes(fileType.mime)) {
        // Delete invalid file
        fs.unlinkSync(req.file.path);
        return res.status(400).json({ error: 'Invalid file content. File type mismatch detected.' });
      }
    } catch (fileTypeError) {
      // If file-type can't determine, delete file for safety
      fs.unlinkSync(req.file.path);
      return res.status(400).json({ error: 'Unable to verify file type' });
    }

    // Continue with file processing...
    // ... rest of your code
  } catch (error) {
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error('Error uploading file:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
});
```

---

## 4. Path Traversal Fix (CRITICAL)

**Update:** `backend/routes/download.js`

```javascript
router.get('/:fileId', async (req, res) => {
  try {
    // Validate fileId format
    const fileId = req.params.fileId;
    if (!/^[a-zA-Z0-9]+$/.test(fileId) || fileId.length < 3 || fileId.length > 50) {
      return res.status(400).json({ error: 'Invalid file ID format' });
    }
    
    const file = await File.findOne({ fileId });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (file.fileUrl) {
      // External URL handling...
      return res.json({ fileUrl: file.fileUrl });
    }

    // Path traversal protection
    const uploadsDir = path.resolve(__dirname, '../uploads');
    const fileName = path.basename(file.fileName); // Remove any path components
    const filePath = path.resolve(uploadsDir, fileName);
    
    // Ensure file is within uploads directory
    if (!filePath.startsWith(uploadsDir)) {
      return res.status(403).json({ error: 'Invalid file path' });
    }

    // Check if file exists and is a file (not directory)
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }
    
    const stats = fs.statSync(filePath);
    if (!stats.isFile()) {
      return res.status(403).json({ error: 'Invalid file' });
    }

    // Update download count
    file.downloadCount += 1;
    await file.save();

    // Set safe filename header
    const safeFilename = file.originalName.replace(/[^a-zA-Z0-9._-]/g, '_');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Type', file.mimeType);

    res.sendFile(filePath);
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
});
```

---

## 5. Input Sanitization (HIGH PRIORITY)

**File:** `backend/middleware/sanitize.js`

```javascript
import validator from 'validator';

export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return validator.escape(input.trim());
};

export const sanitizeLead = (data) => {
  return {
    firstName: sanitizeInput(data.firstName),
    lastName: sanitizeInput(data.lastName),
    email: validator.normalizeEmail(sanitizeInput(data.email)) || '',
    phone: sanitizeInput(data.phone),
    company: sanitizeInput(data.company),
    role: sanitizeInput(data.role),
    fileId: sanitizeInput(data.fileId)
  };
};

export const validateLead = (data) => {
  const errors = [];
  
  // Name validation
  if (!validator.isLength(data.firstName, { min: 2, max: 50 })) {
    errors.push('First name must be 2-50 characters');
  }
  if (!validator.matches(data.firstName, /^[a-zA-Z\s'-]+$/)) {
    errors.push('First name contains invalid characters');
  }
  
  if (!validator.isLength(data.lastName, { min: 2, max: 50 })) {
    errors.push('Last name must be 2-50 characters');
  }
  
  // Email validation
  if (!validator.isEmail(data.email)) {
    errors.push('Invalid email format');
  }
  
  // Phone validation
  if (!validator.isMobilePhone(data.phone, 'any', { strictMode: false })) {
    errors.push('Invalid phone number format');
  }
  
  // Company/Role validation
  if (!validator.isLength(data.company, { min: 2, max: 100 })) {
    errors.push('Company name must be 2-100 characters');
  }
  
  if (!validator.isLength(data.role, { min: 2, max: 100 })) {
    errors.push('Role must be 2-100 characters');
  }
  
  return errors;
};
```

**Update:** `backend/routes/leads.js`

```javascript
import { sanitizeLead, validateLead } from '../middleware/sanitize.js';

router.post('/', async (req, res) => {
  try {
    // Sanitize inputs
    const sanitized = sanitizeLead(req.body);
    
    // Validate
    const validationErrors = validateLead(sanitized);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: validationErrors.join(', ') });
    }
    
    // Validate fileId format
    if (!/^[a-zA-Z0-9]+$/.test(sanitized.fileId) || sanitized.fileId.length < 3) {
      return res.status(400).json({ error: 'Invalid file ID' });
    }
    
    // Continue with lead creation...
    const file = await File.findOne({ fileId: sanitized.fileId });
    // ...
  } catch (error) {
    // Handle error
  }
});
```

---

## 6. CORS Fix (CRITICAL)

**Update:** `backend/server.js`

```javascript
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:3000',
  'http://localhost:5173' // Vite dev server
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['Content-Disposition']
}));
```

---

## 7. Security Headers (MEDIUM PRIORITY)

**Update:** `backend/server.js`

```javascript
import helmet from 'helmet';

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  noSniff: true,
  xssFilter: true,
  frameguard: { action: 'deny' }
}));
```

---

## 8. Error Handling (HIGH PRIORITY)

**File:** `backend/middleware/errorHandler.js`

```javascript
export const errorHandler = (err, req, res, next) => {
  // Log full error server-side
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip
  });
  
  // Don't expose internal errors to client
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  res.status(err.status || 500).json({ 
    error: isDevelopment ? err.message : 'An error occurred. Please try again later.',
    ...(isDevelopment && { stack: err.stack })
  });
};

// 404 handler
export const notFoundHandler = (req, res) => {
  res.status(404).json({ error: 'Route not found' });
};
```

**Update:** `backend/server.js`

```javascript
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// After all routes
app.use(notFoundHandler);
app.use(errorHandler);
```

---

## 9. Environment Variables

**Create:** `backend/.env.example`

```env
# Server
NODE_ENV=production
PORT=3001

# Security
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
SESSION_SECRET=your-session-secret-change-this

# Database
MONGODB_URI=mongodb://localhost:27017/file

# Frontend
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
```

**Update:** `.gitignore`

```
.env
.env.local
.env.production
node_modules/
uploads/*
!uploads/.gitkeep
exports/*
!exports/.gitkeep
```

---

## 10. Secure File ID Generation

**Update:** `backend/routes/upload.js`

```javascript
import crypto from 'crypto';

// Replace weak ID generation
// const fileId = Date.now().toString(36) + Math.random().toString(36).substr(2);

// With secure ID
const fileId = crypto.randomBytes(16).toString('hex');
```

---

## Testing Your Fixes

1. **Test Authentication:**
```bash
# Should fail without token
curl http://localhost:3001/api/leads

# Should work with token
curl -H "Authorization: Bearer YOUR_TOKEN" http://localhost:3001/api/leads
```

2. **Test Rate Limiting:**
```bash
# Make 101 requests quickly
for i in {1..101}; do curl http://localhost:3001/api/health; done
# Should get rate limit error after 100
```

3. **Test File Upload:**
```bash
# Try uploading .exe file (should fail)
curl -X POST -F "file=@malware.exe" http://localhost:3001/api/upload
```

4. **Test Path Traversal:**
```bash
# Try accessing file with ../ (should fail)
curl http://localhost:3001/api/download/../../../etc/passwd
```

---

## Priority Implementation Order

1. ✅ **Day 1:** Authentication, CORS, File Validation
2. ✅ **Day 2:** Rate Limiting, Input Sanitization, Path Traversal Fix
3. ✅ **Day 3:** Security Headers, Error Handling, Logging
4. ✅ **Day 4:** CSRF Protection, HTTPS Enforcement
5. ✅ **Day 5:** Testing and Documentation

---

**Remember:** Security is an ongoing process. Regularly update dependencies and review your security posture.

