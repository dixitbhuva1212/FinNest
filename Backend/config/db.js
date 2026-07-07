import pg from "pg";
import dotenv from "dotenv";

dotenv.config(); // reads .env into process.env

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // required for Neon's hosted Postgres
});

pool.on("connect", () => {
  console.log("🟢 Connected to Postgres");
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client", err);
  process.exit(1);
});
