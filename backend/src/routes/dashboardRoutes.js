import express from "express";
import { getBuyerDashboard, getSellerDashboard } from "../controllers/dashboardController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/seller", protect, getSellerDashboard);
router.get("/buyer", protect, getBuyerDashboard);

export default router;
