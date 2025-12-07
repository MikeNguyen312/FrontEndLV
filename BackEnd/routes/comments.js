const express = require('express');
const router = express.Router();
const CommentController = require('../controllers/commentController');

router.post('/products/:id/comments', CommentController.create);

router.put('/comments/:id', CommentController.update);

router.delete('/comments/:id', CommentController.delete);

router.get('/products/:id/comments', CommentController.getByProduct);

module.exports = router;