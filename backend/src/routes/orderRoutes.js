import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getMyOrders } from "../controllers/orderController.js";

const router = express.Router();

router.get("/my-orders", protect, getMyOrders);

export default router;
