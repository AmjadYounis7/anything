import "dotenv/config";
import { Pool } from "pg";
import { env } from "@/config/env";

const connectionString = env.databaseUrl;

if (!connectionString) {
  throw new Error("DATABASE_URL is missing from environment variables.");
}

export const pool = new Pool({
  connectionString,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

export async function connectDatabase(): Promise<void> {
  const client = await pool.connect();

  try {
    await client.query("SELECT 1");
    console.log("Connected to Neon PostgreSQL successfully.");
  } finally {
    client.release();
  }
}

export async function closeDatabase(): Promise<void> {
  await pool.end();
}
