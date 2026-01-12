import { searchUsersService, updatePublicKeyService, getPublicKeyService } from "../../services/userService";

export const searchUsers = async (req: any, res: any) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const searchResult = await searchUsersService(query);

    return res.status(200).json({ users: searchResult });
  } catch (error) {
    console.error("Error searching users:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

export const updatePublicKey = async (req: any, res: any) => {
    try {
        const { walletAddress, publicKey, signature } = req.body;

        if (!walletAddress || !publicKey || !signature) {
            return res.status(400).json({ error: "Missing required fields" });
        }
        await updatePublicKeyService(walletAddress, publicKey,signature);
        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("Error updating public key:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

export const getPublicKey = async (req: any, res: any) => {
    try {
        const { walletAddress } = req.params;
        if (!walletAddress) {
            return res.status(400).json({ error: "Wallet address required" });
        }

        const userData = await getPublicKeyService(walletAddress);
        if (!userData || !userData.publicIdentityKey) {
            return res.status(404).json({ error: "Public key not found" });
        }

        return res.status(200).json({ 
            publicKey: userData.publicIdentityKey, 
            signature: userData.signature,
            walletPublicKey: userData.walletPublicKey // Ed25519 public key for signature verification
        });
    } catch (error) {
        console.error("Error fetching public key:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
};

