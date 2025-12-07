const express = require('express');
const router = express.Router();
const AdminVariantController = require('../controllers/adminVariantController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/variants/:productId', authMiddleware, adminMiddleware, AdminVariantController.getByProduct);
router.post('/variants', authMiddleware, adminMiddleware, AdminVariantController.create);
router.put('/variants/:id', authMiddleware, adminMiddleware, AdminVariantController.update);
router.delete('/variants/:id', authMiddleware, adminMiddleware, AdminVariantController.delete);

module.exports = router;
