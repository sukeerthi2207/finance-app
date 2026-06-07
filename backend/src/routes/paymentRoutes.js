import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { confirmOrderPayment, createOrder } from "../controllers/paymentController.js";

const router = express.Router();

router.post("/create-order", protect, createOrder);
router.post("/confirm", protect, confirmOrderPayment);

export default router;
