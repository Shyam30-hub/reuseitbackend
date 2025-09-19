const pool = require('../db');

class Category {
  static async getAllCategories() {
    const result = await pool.query('SELECT * FROM categories ');
    return result.rows;
  }

  static async getSubcategoriesByCategoryId(categoryId) {
    const result = await pool.query('SELECT * FROM subcategories WHERE category_id = $1 ', [categoryId]);
    return result.rows;
  }

  static async createCategory(name) {
    const result = await pool.query(
      `INSERT INTO categories (name) VALUES ($1) RETURNING *`,
      [name]
    );
    return result.rows[0];
  }

  static async createSubcategory(categoryId, name) {
    const result = await pool.query(
      `INSERT INTO subcategories (category_id, name) VALUES ($1, $2) RETURNING *`,
      [categoryId, name]
    );
    return result.rows[0];
  }
}

module.exports = Category;
