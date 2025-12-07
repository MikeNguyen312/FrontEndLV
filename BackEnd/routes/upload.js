const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const path = require('path');

// Upload single image
router.post('/image', authMiddleware, adminMiddleware, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Không có file được upload' });
    }

    // Return the file path relative to public/uploads
    const filePath = `/uploads/${req.file.filename}`;
    res.json({ 
      success: true, 
      message: 'Upload ảnh thành công!',
      path: filePath,
      filename: req.file.filename
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi upload ảnh', error: error.message });
  }
});

// Upload multiple images
router.post('/images', authMiddleware, adminMiddleware, upload.array('images', 10), (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Không có file được upload' });
    }

    const filePaths = req.files.map(file => ({
      path: `/uploads/${file.filename}`,
      filename: file.filename
    }));

    res.json({ 
      success: true, 
      message: 'Upload ảnh thành công!',
      files: filePaths
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Lỗi upload ảnh', error: error.message });
  }
});

module.exports = router;

