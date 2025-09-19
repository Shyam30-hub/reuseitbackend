const express = require('express');
const Review = require('../models/reviewmodel');
const authenticate = require('../middleware/authmiddleware');
const router = express.Router();

// ➤ Add a Review
router.post('/add', authenticate, async (req, res) => {
  const { productId, rating, comment } = req.body;
  const reviewerId = req.user.id;

  if (!productId || !rating || !comment) {
    return res.status(400).json({ message: 'productId, rating, and comment are required' });
  }

  try {
    const newReview = await Review.addReview({ productId, reviewerId, rating, comment });
    res.status(201).json({ success: true, review: newReview });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Get Reviews by Product
router.get('/product/:productId', async (req, res) => {
  const { productId } = req.params;

  try {
    const reviews = await Review.getReviewsByProduct(productId);
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Get Reviews by User
router.get('/user/:userId', async (req, res) => {
  const { userId } = req.params;

  try {
    const reviews = await Review.getReviewsByUser(userId);
    res.json({ success: true, reviews });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
