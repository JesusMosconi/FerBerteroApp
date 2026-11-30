import { Pool } from "pg";

const globalPool = globalThis as unknown as { ferPool?: Pool };
export function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is required");
  return globalPool.ferPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
}
