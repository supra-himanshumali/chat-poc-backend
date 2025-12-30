import { db } from "../db";
import { sql } from "drizzle-orm";

const reset = async () => {
  try {
    await db.execute(sql`DROP TABLE IF EXISTS simple_messages CASCADE`);
    await db.execute(sql`DROP TABLE IF EXISTS messages CASCADE`);
    console.log("Tables dropped");
  } catch (e) {
    console.error(e);
  }
  process.exit(0);
};

reset();
