const pool = require('../db');

class User {
  static async findByEmailOrPhone(emailOrPhone) {
    const query = `SELECT * FROM users WHERE email = $1 OR phone = $2 LIMIT 1`;
    const values = [emailOrPhone, emailOrPhone];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async createUser(name, phone, email, hashedPassword) {
    const query = `
      INSERT INTO users (name, phone, email, password)
      VALUES ($1, $2, $3, $4)
      RETURNING id, name, phone, email
    `;
    const values = [name, phone, email, hashedPassword];

    const result = await pool.query(query, values);
    return result.rows[0];
  }
}

module.exports = User;
