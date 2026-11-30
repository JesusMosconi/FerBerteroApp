import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pool } from "../src/db/client";

async function main() {
  try {
    for (const file of readdirSync(resolve("migrations")).filter(name => /^\d+_.*\.sql$/.test(name)).sort()) {
      await pool().query(readFileSync(resolve("migrations", file), "utf8"));
      console.log(`Migration ${file} applied.`);
    }
  } finally { await pool().end(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
