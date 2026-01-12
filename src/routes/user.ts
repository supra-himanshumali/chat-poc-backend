import { Router } from "express";
import { searchUsers, updatePublicKey, getPublicKey } from "../controllers/user";

const router = Router();

router.get("/search", searchUsers);
router.post("/keys", updatePublicKey);
router.get("/:walletAddress/key", getPublicKey);

export default router;
