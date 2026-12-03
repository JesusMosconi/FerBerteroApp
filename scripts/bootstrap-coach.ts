import { pool } from "../src/db/client";
import { bootstrapCoach } from "../src/modules/auth/service";

async function main() {
  if (!process.env.FER_BOOTSTRAP_USERNAME || !process.env.FER_BOOTSTRAP_PASSWORD) {
    throw new Error("FER_BOOTSTRAP_USERNAME and FER_BOOTSTRAP_PASSWORD are required");
  }
  try {
    await bootstrapCoach(process.env.FER_BOOTSTRAP_USERNAME, process.env.FER_BOOTSTRAP_PASSWORD);
    console.log("Coach account created.");
  } finally { await pool().end(); }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
