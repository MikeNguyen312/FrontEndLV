const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customerController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, adminMiddleware, CustomerController.create);
router.get('/', authMiddleware, adminMiddleware, CustomerController.getAll);
router.delete('/:id', authMiddleware, adminMiddleware, CustomerController.delete);

module.exports = router;