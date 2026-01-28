import express from 'express';
import Lead from '../models/Lead.js';
import XLSX from 'xlsx';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { authenticate } from '../middleware/auth.js';
import { validateLeadData } from '../middleware/validators.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// =============================================================================
// ADMIN ROUTES - REQUIRE AUTHENTICATION
// Fixes: Finding #2 (Backend API Exposed), Finding #3 (No Bearer Token)
// =============================================================================

/**
 * Get all leads - REQUIRES AUTHENTICATION
 */
router.get('/', authenticate, async (req, res) => {
  try {
    const leads = await Lead.find().sort({ submittedAt: -1 });
    res.json(leads);
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

/**
 * Export leads to Excel - REQUIRES AUTHENTICATION
 */
router.get('/export', authenticate, async (req, res) => {
  try {
    const leads = await Lead.find().sort({ submittedAt: -1 });

    // Prepare data for Excel with better formatting
    const data = leads.map(lead => {
      const downloadDate = new Date(lead.submittedAt);
      const formattedDate = downloadDate.toLocaleString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });

      return {
        'Downloaded By': `${lead.firstName} ${lead.lastName}`,
        'First Name': lead.firstName,
        'Last Name': lead.lastName,
        'Email': lead.email,
        'Phone': lead.phone,
        'Company': lead.company,
        'Role': lead.role,
        'File Downloaded': lead.fileName,
        'File ID': lead.fileId,
        'Download Date': formattedDate,
        'IP Address': lead.ipAddress || 'N/A'
      };
    });

    // Create workbook
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(data);

    // Set column widths
    const colWidths = [
      { wch: 20 }, { wch: 15 }, { wch: 15 }, { wch: 25 }, { wch: 15 },
      { wch: 20 }, { wch: 20 }, { wch: 30 }, { wch: 15 }, { wch: 20 }, { wch: 15 }
    ];
    worksheet['!cols'] = colWidths;

    XLSX.utils.book_append_sheet(workbook, worksheet, 'File Downloads');

    // Generate filename with timestamp
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
    const filename = `file-downloads-${timestamp}.xlsx`;
    const filepath = path.join(__dirname, '../exports', filename);

    // Write file
    XLSX.writeFile(workbook, filepath);

    // Set headers for download
    res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');

    // Send file
    res.download(filepath, filename, (err) => {
      if (err) {
        console.error('Error downloading file:', err);
        if (!res.headersSent) {
          res.status(500).json({ error: 'Failed to download file' });
        }
      }
    });
  } catch (error) {
    console.error('Error exporting leads:', error);
    res.status(500).json({ error: 'Failed to export leads' });
  }
});

// =============================================================================
// PUBLIC ROUTES - For form submissions
// =============================================================================

/**
 * Submit lead (form submission) - PUBLIC
 * This is the endpoint that end-users use to submit their info before downloading
 * 
 * Security measures:
 * - Input validation and sanitization (Finding #11)
 * - XSS prevention through input escaping
 */
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, company, role, fileId } = req.body;

    // =============================================================================
    // INPUT VALIDATION AND SANITIZATION
    // Fixes: Finding #11 (No Input Validation)
    // =============================================================================

    const validation = validateLeadData({
      firstName, lastName, email, phone, company, role, fileId
    });

    if (!validation.valid) {
      return res.status(400).json({
        error: 'Validation failed',
        errors: validation.errors
      });
    }

    // Use sanitized data
    const sanitizedData = validation.data;

    // Get file info
    const File = (await import('../models/File.js')).default;
    const file = await File.findOne({ fileId: sanitizedData.fileId });

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Get IP address (with proxy consideration)
    const ipAddress = req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.ip ||
      req.connection?.remoteAddress ||
      'unknown';

    // Create lead with sanitized data
    const lead = new Lead({
      firstName: sanitizedData.firstName,
      lastName: sanitizedData.lastName,
      email: sanitizedData.email,
      phone: sanitizedData.phone,
      company: sanitizedData.company,
      role: sanitizedData.role,
      fileId: sanitizedData.fileId,
      fileName: file.originalName,
      ipAddress
    });

    await lead.save();

    // Update download count
    file.downloadCount += 1;
    await file.save();

    res.json({
      success: true,
      message: 'Lead submitted successfully',
      downloadUrl: `/api/download/${sanitizedData.fileId}`,
      fileUrl: file.fileUrl || null,
      fileName: file.originalName
    });
  } catch (error) {
    console.error('Error submitting lead:', error);
    res.status(500).json({ error: 'Failed to submit lead' });
  }
});

export default router;
