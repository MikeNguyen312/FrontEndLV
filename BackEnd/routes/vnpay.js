const express = require('express');
const router = express.Router();
const VNPayController = require('../controllers/vnpayController');

router.get('/verify', VNPayController.verifyReturn);
router.get('/ipn', VNPayController.ipn);

module.exports = router;

