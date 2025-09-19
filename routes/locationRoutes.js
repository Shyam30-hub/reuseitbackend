const express = require('express');
const Product = require('../models/productModel');
const router = express.Router();
const authenticate = require('../middleware/authmiddleware');  // Make sure this exports a function

// GET Nearby Products
router.get('/nearby', authenticate, async (req, res) => {
  const { latitude, longitude, radius } = req.query;

  if (!latitude || !longitude || !radius) {
    return res.status(400).json({ message: 'latitude, longitude, and radius are required' });
  }

  try {
    const nearbyProducts = await Product.findNearby(
      parseFloat(latitude),
      parseFloat(longitude),
      parseFloat(radius)
    );

    res.json({ success: true, products: nearbyProducts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Export the router
module.exports = router;
