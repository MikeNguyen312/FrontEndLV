const express = require('express');
const router = express.Router();
const AdminCommentController = require('../controllers/adminCommentController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/comments', authMiddleware, adminMiddleware, AdminCommentController.getAll);
router.delete('/comments/:id', authMiddleware, adminMiddleware, AdminCommentController.delete);

module.exports = router;

