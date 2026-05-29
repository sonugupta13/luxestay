const express = require('express');
const router = express.Router();
const fs = require('fs').promises;
const path = require('path');
const upload = require('../middleware/uploadMiddleware');
const { protect, admin } = require('../middleware/authMiddleware');

// @desc    Upload multiple room images
// @route   POST /api/upload
// @access  Private/Admin
router.post('/', protect, admin, (req, res) => {
  upload.array('images', 5)(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'Please upload at least one image' });
    }

    const protocol = req.headers['x-forwarded-proto'] || req.protocol;
    const fileDetails = req.files.map((file) => ({
      filename: file.filename,
      url: `${protocol}://${req.get('host')}/uploads/${file.filename}`,
    }));

    res.status(200).json(fileDetails);
  });
});

// @desc    Delete an uploaded image from server disk
// @route   DELETE /api/upload/:filename
// @access  Private/Admin
router.delete('/:filename', protect, admin, async (req, res) => {
  try {
    const filename = req.params.filename;

    // Simple security guard against directory traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ message: 'Invalid file path' });
    }

    const filePath = path.join(__dirname, '../uploads', filename);

    // Check if file exists
    try {
      await fs.access(filePath);
    } catch {
      return res.status(404).json({ message: 'File not found on server' });
    }

    // Delete the file
    await fs.unlink(filePath);
    res.status(200).json({ message: 'File deleted from disk successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
