const pool = require('../db');

class Review {

  // Add a new review
  static async addReview({ productId, reviewerId, rating, comment }) {
    const query = `
      INSERT INTO reviews (product_id, reviewer_id, rating, comment)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const values = [productId, reviewerId, rating, comment];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Get all reviews for a specific product
  static async getReviewsByProduct(productId) {
    const query = `
      SELECT r.*, u.name AS reviewer_name, u.email AS reviewer_email
      FROM reviews r
      JOIN users u ON r.reviewer_id = u.id
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC
    `;

    const result = await pool.query(query, [productId]);
    return result.rows;
  }

  // Get all reviews written by a specific user
  static async getReviewsByUser(userId) {
    const query = `
      SELECT r.*, p.title AS product_title
      FROM reviews r
      JOIN products p ON r.product_id = p.id
      WHERE r.reviewer_id = $1
      ORDER BY r.created_at DESC
    `;

    const result = await pool.query(query, [userId]);
    return result.rows;
  }
}

module.exports = Review;
