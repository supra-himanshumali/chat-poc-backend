import { authService } from "../../services/authService";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

export const auth = async (req: any, res: any) => {
    try {
      const { walletAddress, walletPublicKey, publicIdentityKey, signature } = req.body;
      if (!walletAddress || !walletPublicKey || !publicIdentityKey || !signature) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      console.log("Authenticating user:", walletAddress, "with wallet public key");

      const user = await authService(walletAddress, walletPublicKey, publicIdentityKey, signature);
     
      const token = jwt.sign(
        { walletAddress, publicIdentityKey },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      return res.status(201).json({ message: "User authenticated successfully", user, token });
    } catch (error) {
        console.error("Error authenticating user:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

