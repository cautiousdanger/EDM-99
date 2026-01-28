import express from 'express';
import File from '../models/File.js';
import { authenticate } from '../middleware/auth.js';
import { validateFileId, validateFileUrl, sanitizeString } from '../middleware/validators.js';

const router = express.Router();

// =============================================================================
// FILE MANAGEMENT ROUTES - ALL REQUIRE AUTHENTICATION
// Fixes: Finding #2 (Backend API Exposed), Finding #3 (No Bearer Token)
// =============================================================================

/**
 * Get all files/links - REQUIRES AUTHENTICATION
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const files = await File.find().sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    console.error('Error fetching files:', error);
    res.status(500).json({ error: 'Failed to fetch files' });
  }
});

/**
 * Get single file by fileId - REQUIRES AUTHENTICATION
 */
router.get('/:fileId', authenticate, async (req, res) => {
  try {
    const { fileId } = req.params;

    // Validate fileId
    const validation = validateFileId(fileId);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const file = await File.findOne({ fileId: validation.value });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json(file);
  } catch (error) {
    console.error('Error fetching file:', error);
    res.status(500).json({ error: 'Failed to fetch file' });
  }
});

/**
 * Update file (change PDF URL) - REQUIRES AUTHENTICATION
 */
router.put('/:fileId', authenticate, async (req, res) => {
  try {
    const { fileId } = req.params;
    const { fileUrl, fileName } = req.body;

    // Validate fileId
    const idValidation = validateFileId(fileId);
    if (!idValidation.valid) {
      return res.status(400).json({ error: idValidation.error });
    }

    const file = await File.findOne({ fileId: idValidation.value });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Validate and update URL if provided
    if (fileUrl) {
      const urlValidation = validateFileUrl(fileUrl);
      if (!urlValidation.valid) {
        return res.status(400).json({ error: urlValidation.error });
      }
      file.fileUrl = urlValidation.value;
    }

    // Sanitize and update filename if provided
    if (fileName) {
      const sanitizedName = sanitizeString(fileName);
      if (sanitizedName.length < 1 || sanitizedName.length > 255) {
        return res.status(400).json({ error: 'Invalid file name length' });
      }
      file.originalName = sanitizedName;
    }

    await file.save();

    res.json({
      success: true,
      message: 'File updated successfully',
      file: file
    });
  } catch (error) {
    console.error('Error updating file:', error);
    res.status(500).json({ error: 'Failed to update file' });
  }
});

/**
 * Delete file - REQUIRES AUTHENTICATION
 */
router.delete('/:fileId', authenticate, async (req, res) => {
  try {
    const { fileId } = req.params;

    // Validate fileId
    const validation = validateFileId(fileId);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.error });
    }

    const file = await File.findOneAndDelete({ fileId: validation.value });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json({
      success: true,
      message: 'File deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting file:', error);
    res.status(500).json({ error: 'Failed to delete file' });
  }
});

export default router;
