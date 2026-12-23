import pg from "pg";
import { env } from "../config/env.ts";

export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 3000,
});

// Without this listener, losing an idle connection would crash Node.
pool.on("error", (error) => {
  console.error("Idle database connection lost:", error.message);
});
