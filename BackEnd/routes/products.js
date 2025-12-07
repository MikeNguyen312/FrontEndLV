const express = require('express');
const router = express.Router();

let productController;
try {
  productController = require('../controllers/productController');
} catch (err) {
  console.error('Không tìm thấy productController:', err.message);
  process.exit(1);
}

router.get('/products', productController.getAll);
router.get('/products/:id', productController.getById);

module.exports = router;