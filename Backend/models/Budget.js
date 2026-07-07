import { pool } from "../config/db.js";

export const BudgetModel = {
  // just get the raw budget rows — no spent calculation yet
 async findAllByUser(userId) {
  const result = await pool.query(
    `SELECT
       id,
       user_id       AS "userId",
       category_id   AS "categoryId",
       limit_amount::float8 AS "limitAmount",
       period_month  AS "periodMonth",
       period_year   AS "periodYear",
       created_at    AS "createdAt"
     FROM budgets
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );
  return result.rows;
},
  async create({ userId, categoryId, limitAmount, periodMonth, periodYear }) {
    const result = await pool.query(
      `INSERT INTO budgets (user_id, category_id, limit_amount, period_month, period_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING
         id,
         user_id      AS "userId",
         category_id  AS "categoryId",
         limit_amount AS "limitAmount",
         period_month AS "periodMonth",
         period_year  AS "periodYear",
         created_at   AS "createdAt"`,
      [userId, categoryId, limitAmount, periodMonth, periodYear]
    );
    return result.rows[0];
  },

  async remove({ id, userId }) {
    const result = await pool.query(
      "DELETE FROM budgets WHERE id = $1 AND user_id = $2 RETURNING id",
      [id, userId]
    );
    return result.rows[0] || null;
  },
};