const express = require('express');
const router = express.Router();
const Product = require('../models/productModel');
const authenticate = require('../middleware/authmiddleware');

// Add Product Route
router.post('/add', authenticate, async (req, res) => {
  const { title, description, category, price, condition, address, images } = req.body;

  if (!title || !description || !category || !price || !condition ) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }

  try {
    const product = await Product.create({
      userId: req.user.id,
      title,
      description,
      category,
      price,  
      condition,
      address,
      images,  // Expect an array of image URLs
    });

    res.json({ success: true, product });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Optional: Get All Products (for frontend)
router.get('/', async (req, res) => {
  try {
    const products = await Product.getAll();
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
