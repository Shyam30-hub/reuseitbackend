const pool = require('../db');

class Offer {
  
  // Create a new offer
  static async makeOffer({ productId, buyerId, offerPrice }) {
    const query = `
      INSERT INTO offers (product_id, buyer_id, offer_price)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const values = [productId, buyerId, offerPrice];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Accept or Reject offer
  static async updateOfferStatus(offerId, status) {
    const query = `
      UPDATE offers
      SET status = $1
      WHERE offer_id = $2
      RETURNING *;
    `;
    const result = await pool.query(query, [status, offerId]);
    return result.rows[0];
  }

  // Get offer history for a product
  static async getOfferHistory(productId) {
    const query = `
      SELECT o.*, u.name AS buyer_name, u.email AS buyer_email
      FROM offers o
      JOIN users u ON o.buyer_id = u.id
      WHERE o.product_id = $1
      ORDER BY o.created_at DESC
    `;

    const result = await pool.query(query, [productId]);
    return result.rows;
  }
}

module.exports = Offer;
