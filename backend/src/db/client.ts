import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { PrismaClient } from "../../generated/prisma/client.ts";
import { env } from "../config/env.ts";

// One connection pool for the whole process: Prisma and the sessions share it.
export const pool = new pg.Pool({
  connectionString: env.DATABASE_URL,
  connectionTimeoutMillis: 3000,
});

// Without this listener, losing an idle connection would crash Node.
pool.on("error", (error) => {
  console.error("Idle database connection lost:", error.message);
});

export const prisma = new PrismaClient({ adapter: new PrismaPg(pool) });
