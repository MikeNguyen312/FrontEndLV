const express = require('express');
const router = express.Router();
const AdminProductController = require('../controllers/adminProductController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/products', authMiddleware, adminMiddleware, AdminProductController.getAll);
router.post('/products', authMiddleware, adminMiddleware, AdminProductController.createProduct);
router.put('/products/:id', authMiddleware, adminMiddleware, AdminProductController.updateProduct);
router.delete('/products/:id', authMiddleware, adminMiddleware, AdminProductController.deleteProduct);

module.exports = router;