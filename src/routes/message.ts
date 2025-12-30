import { Router } from "express";
import { getMessages, getRecentChats } from "../services/messageService";

const router = Router();

router.get("/:roomId", async (req, res) => {
  try {
    const { roomId } = req.params;
    const messages = await getMessages(roomId);
    res.json({ messages });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch messages" });
  }
});

router.get("/recent/:walletAddress", async (req, res) => {
  try {
    const { walletAddress } = req.params;
    const recentChats = await getRecentChats(walletAddress);
    res.json({ recentChats });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch recent chats" });
  }
});

export default router;
