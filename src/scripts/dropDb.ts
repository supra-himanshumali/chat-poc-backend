import { db } from "../db";
import { sql } from "drizzle-orm";

async function main() {
  console.log("Dropping all tables...");
  await db.execute(sql`DROP SCHEMA public CASCADE;`);
  await db.execute(sql`CREATE SCHEMA public;`);
  await db.execute(sql`GRANT ALL ON SCHEMA public TO postgres;`);
  await db.execute(sql`GRANT ALL ON SCHEMA public TO public;`);
  console.log("All tables dropped and public schema recreated.");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
