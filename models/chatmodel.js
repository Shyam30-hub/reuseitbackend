const pool = require('../db');

class Chat {
  
  static async createChat(user1Id, user2Id) {
    const result = await pool.query(
      `INSERT INTO chats (user1_id, user2_id) VALUES ($1, $2) RETURNING *`,
      [user1Id, user2Id]
    );
    return result.rows[0];
  }

  static async getChatHistory(chatId) {
    const result = await pool.query(
      `SELECT * FROM messages WHERE chat_id = $1 ORDER BY timestamp ASC`,
      [chatId]
    );
    return result.rows;
  }

  static async createMessage(chatId, senderId, text) {
    const result = await pool.query(
      `INSERT INTO messages (chat_id, sender_id, text) VALUES ($1, $2, $3) RETURNING *`,
      [chatId, senderId, text]
    );
    return result.rows[0];
  }

  static async getUserChats(userId) {
    const result = await pool.query(
      `SELECT c.id AS chat_id, c.user1_id, c.user2_id,
        (SELECT text FROM messages WHERE chat_id = c.id ORDER BY timestamp DESC LIMIT 1) AS last_message,
        (SELECT timestamp FROM messages WHERE chat_id = c.id ORDER BY timestamp DESC LIMIT 1) AS last_message_timestamp,
        CASE WHEN c.user1_id = $1 THEN c.user2_id ELSE c.user1_id END AS other_user_id
      FROM chats c
      WHERE c.user1_id = $1 OR c.user2_id = $1
      ORDER BY last_message_timestamp DESC`,
      [userId]
    );

    return result.rows;
  }
}

module.exports = Chat;
