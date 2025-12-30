import { db } from "../db";
import { eq } from "drizzle-orm";
import { users } from "../db/schema";

export const authService = async (walletAddress: string, publicIdentityKey: string) => {
    try{
    const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress));
      if (user.length > 0) {
        return { message: "User already exists" };
      }
      const newUser = await db.insert(users).values({ walletAddress, publicIdentityKey });
      console.log("🚀 ~ authService ~ newUser:", newUser)
      return { message: "User registered successfully", user: newUser };
    }
    catch(error){
        console.log("🚀 ~ authService ~ error:", error)
    }
}
