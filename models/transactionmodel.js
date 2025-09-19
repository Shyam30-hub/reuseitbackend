const pool = require('../db');

class Transaction {
  
  static async create({ userId, productId, paymentId, orderId, signature, amount, status }) {
    const query = `
      INSERT INTO transactions (user_id, product_id, payment_id, order_id, signature, amount, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *;
    `;

    const values = [userId, productId, paymentId, orderId, signature, amount, status];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getAllByUser(userId) {
    const result = await pool.query(
      `SELECT * FROM transactions WHERE user_id = $1 ORDER BY created_at DESC`,
      [userId]
    );
    return result.rows;
  }
}

module.exports = Transaction;
