import { Router } from "express";
import { searchUsers } from "../controllers/user";

const router = Router();

router.get("/search", searchUsers);

export default router;
