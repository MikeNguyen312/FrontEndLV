const express = require('express');
const router = express.Router();
const OrderController = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, OrderController.create);
router.get('/my', authMiddleware, OrderController.getMyOrders);
router.put('/:id/cancel', authMiddleware, OrderController.cancelMyOrder);

module.exports = router;