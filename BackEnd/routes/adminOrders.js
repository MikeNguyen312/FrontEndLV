const express = require('express');
const router = express.Router();
const AdminOrderController = require('../controllers/adminOrderController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, adminMiddleware, AdminOrderController.getAll);
router.put('/:id', authMiddleware, adminMiddleware, AdminOrderController.updateStatus);
router.delete('/:id', authMiddleware, adminMiddleware, AdminOrderController.delete);

module.exports = router;