const pool = require('../db');

class Report {
  
  // Submit a new report
  static async submitReport({ reporterId, reportedUserId, reportedProductId, reason }) {
    const query = `
      INSERT INTO reports (reporter_id, reported_user_id, reported_product_id, reason)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;

    const values = [reporterId, reportedUserId, reportedProductId, reason];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  // Get all reports (Admin View)
  static async getAllReports() {
    const query = `
      SELECT r.*, u1.name AS reporter_name, u2.name AS reported_user_name, p.title AS reported_product_title
      FROM reports r
      LEFT JOIN users u1 ON r.reporter_id = u1.id
      LEFT JOIN users u2 ON r.reported_user_id = u2.id
      LEFT JOIN products p ON r.reported_product_id = p.id
      ORDER BY r.created_at DESC
    `;

    const result = await pool.query(query);
    return result.rows;
  }

  // Resolve a report (set status to 'resolved')
  static async resolveReport(reportId) {
    const query = `
      UPDATE reports
      SET status = 'resolved'
      WHERE report_id = $1
      RETURNING *;
    `;

    const result = await pool.query(query, [reportId]);
    return result.rows[0];
  }
}

module.exports = Report;
