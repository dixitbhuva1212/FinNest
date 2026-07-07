import { pool } from "../config/db.js";

export const CategoryModel = {
  async findAllByUser(userId) {
    const result = await pool.query(
      `SELECT c.id, c.name, c.icon, c.color, c.monthly_budget AS budget,
              COALESCE(SUM(t.amount) FILTER (
                WHERE t.type = 'expense'
                AND date_trunc('month', t.occurred_on) = date_trunc('month', CURRENT_DATE)
              ), 0) AS spent
       FROM categories c
       LEFT JOIN transactions t ON t.category_id = c.id AND t.user_id = c.user_id
       WHERE c.user_id = $1
       GROUP BY c.id
       ORDER BY c.created_at ASC`,
      [userId]
    );
    return result.rows;
  },

  async create({ userId, name, icon, color, budget }) {
    const result = await pool.query(
      `INSERT INTO categories (user_id, name, icon, color, monthly_budget)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [userId, name, icon || "ShoppingCart", color || "#8FA998", budget || 0]
    );
    return result.rows[0];
  },

  async update({ id, userId, name, icon, color, budget }) {
    const result = await pool.query(
      `UPDATE categories
       SET name = COALESCE($1, name),
           icon = COALESCE($2, icon),
           color = COALESCE($3, color),
           monthly_budget = COALESCE($4, monthly_budget)
       WHERE id = $5 AND user_id = $6
       RETURNING *`,
      [name, icon, color, budget, id, userId]
    );
    return result.rows[0] || null;
  },

  async remove({ id, userId }) {
    const result = await pool.query(
      "DELETE FROM categories WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );
    return result.rows[0] || null;
  },
};