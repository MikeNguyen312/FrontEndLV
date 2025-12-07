const express = require('express');
const router = express.Router();
const CartController = require('../controllers/cartController');
const { authMiddleware } = require('../middleware/auth');

// Get all cart items
router.get('/', authMiddleware, CartController.getAll);

// Get cart count
router.get('/count', authMiddleware, CartController.getCount);

// Add item to cart
router.post('/', authMiddleware, CartController.add);

// Update cart item quantity
router.put('/:id', authMiddleware, CartController.update);

// Remove item from cart
router.delete('/:id', authMiddleware, CartController.remove);

// Clear entire cart
router.delete('/', authMiddleware, CartController.clear);

module.exports = router;
