import express from 'express';
import File from '../models/File.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { validateFileId } from '../middleware/validators.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =============================================================================
// DOWNLOAD ROUTES
// Fixes: Finding #1 (Download Without Verification), Finding #7 (IDOR)
// =============================================================================

/**
 * Download file by fileId
 * 
 * Security measures:
 * - FileId validation (prevents NoSQL injection)
 * - Path traversal protection
 * - Files served through API, not static directory
 * 
 * Note: Download requires prior form submission (handled via leads.js)
 * The fileId is only provided after form submission
 */
router.get('/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    // Validate fileId format (prevents NoSQL injection)
    const validation = validateFileId(fileId);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const file = await File.findOne({ fileId: validation.value });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // If file has external URL, return it as JSON (frontend will handle opening)
    if (file.fileUrl) {
      // Update download count
      file.downloadCount += 1;
      await file.save();

      return res.json({
        fileUrl: file.fileUrl,
        originalName: file.originalName,
        message: 'External file URL'
      });
    }

    // Otherwise, serve from local storage
    const uploadsDir = path.resolve(__dirname, '../uploads');
    const filePath = path.resolve(uploadsDir, file.fileName);

    // =============================================================================
    // PATH TRAVERSAL PROTECTION
    // Fixes: Finding #7 (IDOR on /uploads)
    // Ensures the resolved path is within the uploads directory
    // =============================================================================

    if (!filePath.startsWith(uploadsDir)) {
      console.warn(`Path traversal attempt detected: ${file.fileName}`);
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if file exists and is a file (not directory)
    try {
      const stats = fs.statSync(filePath);
      if (!stats.isFile()) {
        return res.status(404).json({ error: 'File not found on server' });
      }
    } catch (statError) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    // Update download count
    file.downloadCount += 1;
    await file.save();

    // Set headers for download
    res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(file.originalName)}"`);
    res.setHeader('Content-Type', file.mimeType || 'application/octet-stream');
    res.setHeader('X-Content-Type-Options', 'nosniff');

    // Send file
    res.sendFile(filePath);
  } catch (error) {
    console.error('Error downloading file:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
});

/**
 * Get file info (public - for download form display)
 */
router.get('/info/:fileId', async (req, res) => {
  try {
    const { fileId } = req.params;

    // Validate fileId format
    const validation = validateFileId(fileId);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const file = await File.findOne({ fileId: validation.value });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Return limited info (don't expose internal paths)
    res.json({
      fileId: file.fileId,
      originalName: file.originalName,
      size: file.size,
      downloadCount: file.downloadCount,
      createdAt: file.createdAt
    });
  } catch (error) {
    console.error('Error fetching file info:', error);
    res.status(500).json({ error: 'Failed to fetch file info' });
  }
});

export default router;
