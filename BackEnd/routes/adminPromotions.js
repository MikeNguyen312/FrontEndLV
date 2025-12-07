const express = require('express');
const router = express.Router();
const AdminPromotionController = require('../controllers/adminPromotionController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/promotions', authMiddleware, adminMiddleware, AdminPromotionController.getAll);
router.post('/promotions', authMiddleware, adminMiddleware, AdminPromotionController.create);
router.put('/promotions/:id', authMiddleware, adminMiddleware, AdminPromotionController.update);
router.delete('/promotions/:id', authMiddleware, adminMiddleware, AdminPromotionController.delete);

module.exports = router;