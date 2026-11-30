import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pool } from "../src/db/client";

async function main() {
  await pool().query(readFileSync(resolve("migrations/001_initial.sql"), "utf8"));
  console.log("Migration 001 applied.");
  await pool().end();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
