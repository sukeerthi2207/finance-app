import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { placeBid } from "../controllers/bidController.js";

const router = express.Router();

router.post("/place", protect, placeBid);

export default router;
