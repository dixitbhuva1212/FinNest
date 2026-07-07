import { pool } from "../config/db.js";

export const TransactionModel = {
  async findAllByUser(userId, { type, category, q } = {}) {
    const conditions = ["t.user_id = $1"];
    const values = [userId];

    if (type && type !== "all") {
      values.push(type);
      conditions.push(`t.type = $${values.length}`);
    }
    if (category && category !== "all") {
      values.push(category);
      conditions.push(`c.name = $${values.length}`);
    }
    if (q) {
      values.push(`%${q}%`);
      conditions.push(`t.description ILIKE $${values.length}`);
    }

    const result = await pool.query(
      `SELECT t.id, t.description, t.amount, t.type, t.occurred_on,
              c.name AS category, c.color AS category_color
       FROM transactions t
       LEFT JOIN categories c ON c.id = t.category_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY t.occurred_on DESC, t.created_at DESC`,
      values
    );
    return result.rows;
  },

  async create({ userId, categoryId, description, amount, type, occurredOn }) {
    const result = await pool.query(
      `INSERT INTO transactions (user_id, category_id, description, amount, type, occurred_on)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6, CURRENT_DATE))
       RETURNING *`,
      [userId, categoryId || null, description, amount, type, occurredOn || null]
    );
    return result.rows[0];
  },

  async update({ id, userId, description, amount, type, categoryId, occurredOn }) {
    const result = await pool.query(
      `UPDATE transactions
       SET description = COALESCE($1, description),
           amount = COALESCE($2, amount),
           type = COALESCE($3, type),
           category_id = COALESCE($4, category_id),
           occurred_on = COALESCE($5, occurred_on)
       WHERE id = $6 AND user_id = $7
       RETURNING *`,
      [description, amount, type, categoryId, occurredOn, id, userId]
    );
    return result.rows[0] || null;
  },

  async remove({ id, userId }) {
    const result = await pool.query(
      "DELETE FROM transactions WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );
    return result.rows[0] || null;
  },

  async getSummary(userId) {
    const result = await pool.query(
      `SELECT
        COALESCE(SUM(amount) FILTER (WHERE type = 'income'), 0) AS income,
        COALESCE(SUM(amount) FILTER (WHERE type = 'expense'), 0) AS expense
       FROM transactions
       WHERE user_id = $1
       AND date_trunc('month', occurred_on) = date_trunc('month', CURRENT_DATE)`,
      [userId]
    );
    return result.rows[0];
  },
};