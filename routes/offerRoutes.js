const express = require('express');
const Offer = require('../models/Offermodel');
const authenticate = require('../middleware/authmiddleware');
const router = express.Router();

// ➤ Make an Offer
router.post('/make', authenticate, async (req, res) => {
  const { productId, offerPrice } = req.body;
  const buyerId = req.user.id;

  if (!productId || !offerPrice) {
    return res.status(400).json({ message: 'productId and offerPrice are required' });
  }

  try {
    const newOffer = await Offer.makeOffer({ productId, buyerId, offerPrice });
    res.status(201).json({ success: true, offer: newOffer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Accept or Reject Offer
router.patch('/update/:offerId', authenticate, async (req, res) => {
  const { offerId } = req.params;
  const { status } = req.body;

  if (!['pending', 'accepted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status value' });
  }

  try {
    const updatedOffer = await Offer.updateOfferStatus(offerId, status);
    res.json({ success: true, offer: updatedOffer });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Get Offer History for a Product
router.get('/:productId/history', authenticate, async (req, res) => {
  const { productId } = req.params;

  try {
    const history = await Offer.getOfferHistory(productId);
    res.json({ success: true, history });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
