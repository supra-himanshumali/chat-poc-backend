import { db } from "../db";
import { users, conversations, conversationParticipants, messages, deviceKeys, sessionKeys } from "../db/schema";
import { sql } from "drizzle-orm";

const clearDb = async () => {
  try {
    console.log("Clearing database...");
    
    // Disable triggers/constraints if needed, or delete in order
    await db.delete(messages);
    await db.delete(conversationParticipants);
    await db.delete(sessionKeys);
    await db.delete(conversations);
    await db.delete(deviceKeys);
    await db.delete(users);

    console.log("Database cleared successfully.");
    process.exit(0);
  } catch (error) {
    console.error("Error clearing database:", error);
    process.exit(1);
  }
};

clearDb();
