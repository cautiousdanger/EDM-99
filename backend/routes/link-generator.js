import express from 'express';
import File from '../models/File.js';
import { authenticate } from '../middleware/auth.js';
import { validateFileUrl, sanitizeString } from '../middleware/validators.js';

const router = express.Router();

// =============================================================================
// LINK GENERATOR - REQUIRES AUTHENTICATION
// Fixes: Finding #10 (Phishing via URL-Based File Upload)
// =============================================================================

/**
 * Dangerous file extensions that could be used for phishing
 */
const PHISHING_EXTENSIONS = [
  '.html', '.htm', '.xhtml',
  '.php', '.php3', '.php4', '.php5',
  '.asp', '.aspx',
  '.jsp', '.jspx',
  '.js', '.mjs',
  '.exe', '.msi', '.bat', '.cmd', '.ps1', '.vbs'
];

/**
 * Generate download link from PDF URL - REQUIRES AUTHENTICATION
 * 
 * Security measures:
 * - Authentication required
 * - URL validation
 * - Block dangerous file types
 * - Local file path rejection
 */
router.post('/', authenticate, async (req, res) => {
  try {
    const { fileUrl, fileName } = req.body;

    // =============================================================================
    // URL VALIDATION
    // Fixes: Finding #10 (Phishing via URL)
    // =============================================================================

    if (!fileUrl) {
      return res.status(400).json({ error: 'PDF URL is required' });
    }

    // Validate URL format and safety
    const urlValidation = validateFileUrl(fileUrl);
    if (!urlValidation.valid) {
      return res.status(400).json({ error: urlValidation.error });
    }

    // Additional check for phishing extensions
    try {
      const parsedUrl = new URL(fileUrl);
      const pathname = parsedUrl.pathname.toLowerCase();

      for (const ext of PHISHING_EXTENSIONS) {
        if (pathname.endsWith(ext)) {
          return res.status(400).json({
            error: `Files with ${ext} extension are not allowed for security reasons. Only document files (PDF, DOC, DOCX, PPT, PPTX) are permitted.`
          });
        }
      }
    } catch (err) {
      return res.status(400).json({ error: 'Invalid URL format' });
    }

    // Generate unique fileId
    const fileId = Date.now().toString(36) + Math.random().toString(36).substr(2);

    // Extract and sanitize filename from URL if not provided
    let originalName = 'document.pdf';
    if (fileName) {
      originalName = sanitizeString(fileName);
    } else {
      try {
        const urlPath = new URL(fileUrl).pathname;
        const urlFileName = urlPath.split('/').pop();
        if (urlFileName && urlFileName.includes('.')) {
          // Sanitize the extracted filename
          originalName = sanitizeString(decodeURIComponent(urlFileName));
        }
      } catch (e) {
        // Use default name
      }
    }

    // Limit filename length
    if (originalName.length > 255) {
      originalName = originalName.substring(0, 255);
    }

    // Save file info to database
    const file = new File({
      fileId,
      originalName,
      fileUrl: urlValidation.value,
      mimeType: 'application/pdf',
      uploadedBy: req.user?.username || 'admin'
    });

    await file.save();

    // Generate download link
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const downloadLink = `${frontendUrl}/download/${fileId}`;

    res.json({
      success: true,
      fileId,
      downloadLink: downloadLink,
      message: 'Link generated successfully! Use this link in your PDF.'
    });
  } catch (error) {
    console.error('Error generating link:', error);
    res.status(500).json({ error: 'Failed to generate link' });
  }
});

export default router;
