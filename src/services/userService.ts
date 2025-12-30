import { db } from "../db";
import { users } from "../db/schema";
import { ilike, or } from "drizzle-orm";

export const searchUsersService = async (query: string) => {
  try {
    const searchResult = await db
      .select({
        id: users.id,
        walletAddress: users.walletAddress,
        publicIdentityKey: users.publicIdentityKey,
      })
      .from(users)
      .where(
        or(
          ilike(users.walletAddress, `%${query}%`)
        )
      )
      .limit(10);
      
    return searchResult;
  } catch (error) {
    console.error("Error in searchUsersService:", error);
    throw error;
  }
};
