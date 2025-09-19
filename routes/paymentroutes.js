const express = require('express');
const Razorpay = require('razorpay');
const Transaction = require('../models/transactionmodel');
const authenticate = require('../middleware/authmiddleware');
const crypto = require('crypto');
const router = express.Router();

// Initialize Razorpay instance
const razorpayInstance = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

// ➤ Create Payment Intent (Order)
router.post('/create-order', authenticate, async (req, res) => {
  const { amount, productId } = req.body;
  const userId = req.user.id;

  const options = {
    amount: amount * 100,  // Razorpay expects amount in paise
    currency: 'INR',
    receipt: `order_rcptid_${Date.now()}`
  };

  try {
    const order = await razorpayInstance.orders.create(options);

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ➤ Payment Confirmation Webhook (Razorpay calls this)
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers['x-razorpay-signature'];

  const generatedSignature = crypto
    .createHmac('sha256', secret)
    .update(req.body)
    .digest('hex');

  if (generatedSignature !== signature) {
    return res.status(400).json({ message: 'Invalid signature' });
  }

  const event = JSON.parse(req.body.toString());

  if (event.event === 'payment.captured') {
    const { order_id, payment_id, amount } = event.payload.payment.entity;

    // Extract productId and userId from order metadata if you passed it when creating the order
    const metadata = event.payload.payment.entity.notes || {};
    const productId = metadata.productId;
    const userId = metadata.userId;

    await Transaction.create({
      userId,
      productId,
      paymentId,
      orderId: order_id,
      signature,
      amount,
      status: 'paid'
    });
  }

  res.status(200).json({ success: true });
});

module.exports = router;
