import { db } from "../db";
import { eq } from "drizzle-orm";
import { users } from "../db/schema";

export const authService = async (walletAddress: string, walletPublicKey: string, publicIdentityKey: string, pubSignature: string) => {
    try {
        console.log(`Backend: Registering user ${walletAddress} with wallet public key`);

        // const expectedMessage = `Verify Chat Identity: ${publicIdentityKey}`;
        // Verify using nacl.sign.detached.verify(messageBytes, signatureBytes, walletPublicKeyBytes)

        const user = await db.select().from(users).where(eq(users.walletAddress, walletAddress));
        if (user.length > 0) {
            console.log("🚀 ~ authService ~ user found:", user[0].walletAddress);
            if (user[0].walletPublicKey !== walletPublicKey) {
                await db.update(users).set({ walletPublicKey }).where(eq(users.walletAddress, walletAddress));
            }
            return { message: "User already exists", user: user[0] };
        }
        
        const newUser = await db.insert(users).values({ 
            walletAddress, 
            walletPublicKey,
            publicIdentityKey, 
            signature: pubSignature 
        });
        console.log("🚀 ~ authService ~ newUser registered:", newUser);
        return { message: "User registered successfully", user: newUser };
    }
    catch (error) {
        console.log("🚀 ~ authService ~ error:", error);
        return { error: "Authentication failed", details: error };
    }
}
