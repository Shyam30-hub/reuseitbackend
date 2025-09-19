const express = require('express');
const Category = require('../models/categorymodel');

const router = express.Router();

// Get all categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Category.getAllCategories();
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get subcategories by category ID
router.get('/categories/:categoryId/subcategories', async (req, res) => {
  const { categoryId } = req.params;

  try {
    const subcategories = await Category.getSubcategoriesByCategoryId(categoryId);
    res.json({ success: true, subcategories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
