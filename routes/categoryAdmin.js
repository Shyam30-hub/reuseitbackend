const express = require('express');
const Category = require('../models/categorymodel.js');
const router = express.Router();

// Create a new category (Admin only)
router.post('/category', async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Category name is required' });
  }

  try {
    const newCategory = await Category.createCategory(name);
    res.status(201).json({ success: true, category: newCategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create a new subcategory under a category (Admin only)
router.post('/subcategory', async (req, res) => {
  const { categoryId, name } = req.body;

  if (!categoryId || !name) {
    return res.status(400).json({ message: 'Category ID and subcategory name are required' });
  }

  try {
    const newSubcategory = await Category.createSubcategory(categoryId, name);
    res.status(201).json({ success: true, subcategory: newSubcategory });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
