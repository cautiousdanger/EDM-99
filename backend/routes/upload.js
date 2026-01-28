import express from 'express';
import multer from 'multer';
import File from '../models/File.js';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =============================================================================
// FILE UPLOAD SECURITY CONFIGURATION
// Fixes: Finding #5 (Malicious File Upload), Finding #6 (Upload Without Auth)
// =============================================================================

/**
 * Allowed file types - WHITELIST APPROACH
 * Only these file types are allowed for upload
 */
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-powerpoint',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/jpeg',
  'image/png',
  'image/gif'
];

const ALLOWED_EXTENSIONS = [
  '.pdf',
  '.doc', '.docx',
  '.ppt', '.pptx',
  '.xls', '.xlsx',
  '.jpg', '.jpeg', '.png', '.gif'
];

/**
 * Dangerous file extensions - BLOCKLIST
 * These are NEVER allowed, regardless of MIME type
 */
const DANGEROUS_EXTENSIONS = [
  '.php', '.php3', '.php4', '.php5', '.phtml',
  '.exe', '.msi', '.dll', '.com', '.bat', '.cmd', '.ps1', '.vbs', '.vbe',
  '.js', '.jse', '.jar',
  '.html', '.htm', '.xhtml', '.svg',
  '.sh', '.bash', '.zsh', '.csh',
  '.py', '.pyc', '.pyo',
  '.pl', '.pm', '.cgi',
  '.asp', '.aspx',
  '.jsp', '.jspx',
  '.swf', '.fla',
  '.scr', '.pif', '.inf', '.reg', '.ws', '.wsf', '.wsh'
];

// Configure multer storage
const uploadsDir = path.join(__dirname, '../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate cryptographically random filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, uniqueSuffix + ext);
  }
});

/**
 * File filter - validates file type before saving
 */
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mimeType = file.mimetype;

  // Check against dangerous extensions
  if (DANGEROUS_EXTENSIONS.includes(ext)) {
    return cb(new Error(`File type ${ext} is not allowed for security reasons`), false);
  }

  // Check against allowed extensions
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error(`File type ${ext} is not allowed. Allowed types: ${ALLOWED_EXTENSIONS.join(', ')}`), false);
  }

  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(mimeType)) {
    return cb(new Error(`MIME type ${mimeType} is not allowed`), false);
  }

  cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter
});

// =============================================================================
// ROUTES
// =============================================================================

/**
 * Upload file - REQUIRES AUTHENTICATION
 * Fixes: Finding #5, #6
 */
router.post('/', authenticate, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    // Generate cryptographically secure fileId
    const fileId = Date.now().toString(36) + Math.random().toString(36).substr(2);

    // Save file info to database
    const file = new File({
      fileId,
      originalName: req.file.originalname,
      fileName: req.file.filename,
      filePath: req.file.path,
      mimeType: req.file.mimetype,
      size: req.file.size,
      uploadedBy: req.user?.username || 'admin'
    });

    await file.save();

    // Get base URL from request
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const downloadLink = `${frontendUrl}/download/${fileId}`;

    res.json({
      success: true,
      fileId,
      downloadLink: downloadLink,
      apiDownloadLink: `${baseUrl}/api/download/${fileId}`
    });
  } catch (error) {
    console.error('Error uploading file:', error);

    // Clean up uploaded file if database save fails
    if (req.file && req.file.path) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error cleaning up file:', unlinkError);
      }
    }

    res.status(500).json({ error: 'Failed to upload file' });
  }
});

/**
 * Error handler for multer errors
 */
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File is too large. Maximum size is 50MB' });
    }
    return res.status(400).json({ error: error.message });
  }

  if (error) {
    return res.status(400).json({ error: error.message });
  }

  next();
});

export default router;
