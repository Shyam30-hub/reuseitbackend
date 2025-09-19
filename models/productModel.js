const pool = require('../db'); // PostgreSQL pool connection

class Product {
  static async create({
    userId,
    title,
    description,
    subcategoryId,
    price,
    condition,
    address,
    images,
    latitude,
    longitude
  }) {
    const query = `
      INSERT INTO products (user_id, title, description, subcategory_id, price, condition, address, images, latitude, longitude)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *;
    `;

    const values = [
      userId,
      title,
      description,
      subcategoryId,
      price,
      condition,
      address,
      images,    // Should be TEXT[] in PostgreSQL
      latitude,
      longitude
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async getAll() {
    const result = await pool.query(`
      SELECT p.*, sc.name AS subcategory_name, c.name AS category_name
      FROM products p
      LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
      LEFT JOIN categories c ON sc.category_id = c.id
      ORDER BY p.created_at DESC
    `);

    return result.rows;
  }

  static async getById(id) {
    const result = await pool.query(`
      SELECT p.*, sc.name AS subcategory_name, c.name AS category_name
      FROM products p
      LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
      LEFT JOIN categories c ON sc.category_id = c.id
      WHERE p.id = $1
    `, [id]);

    return result.rows[0];
  }

static async findNearby(userLat, userLong, radiusKm) {
  const result = await pool.query(
    `SELECT p.*, sc.name AS subcategory_name, c.name AS category_name,
      (6371 * acos(
        cos(radians($1)) * cos(radians(latitude)) * 
        cos(radians(longitude) - radians($2)) + 
        sin(radians($1)) * sin(radians(latitude))
      )) AS distance
    FROM products p
    LEFT JOIN subcategories sc ON p.subcategory_id = sc.id
    LEFT JOIN categories c ON sc.category_id = c.id
    WHERE (6371 * acos(
        cos(radians($1)) * cos(radians(latitude)) * 
        cos(radians(longitude) - radians($2)) + 
        sin(radians($1)) * sin(radians(latitude))
      )) < $3
    ORDER BY distance ASC`,
    [userLat, userLong, radiusKm]
  );

  return result.rows;
}

}

module.exports = Product;
