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

export const updatePublicKeyService = async (walletAddress: string, publicKey: string, signature: string) => {
    try {
        const existingUser = await db.select().from(users).where(ilike(users.walletAddress, walletAddress)).limit(1);
        
        if (existingUser.length === 0) {
            await db.insert(users).values({
                walletAddress,
                publicIdentityKey: publicKey,
                signature,
            });
        } else {
            await db.update(users)
                .set({ publicIdentityKey: publicKey, signature })
                .where(ilike(users.walletAddress, walletAddress));
        }
    } catch (error) {
        console.error("Error in updatePublicKeyService:", error);
        throw error;
    }
};

export const getPublicKeyService = async (walletAddress: string) => {
    try {
        const result = await db
            .select({ 
                publicIdentityKey: users.publicIdentityKey, 
                signature: users.signature,
                walletPublicKey: users.walletPublicKey 
            })
            .from(users)
            .where(ilike(users.walletAddress, walletAddress))
            .limit(1);
            
        return result[0] || null;
    } catch (error) {
        console.error("Error in getPublicKeyService:", error);
        throw error;
    }
};

