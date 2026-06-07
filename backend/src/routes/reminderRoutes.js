import express from "express";
import { generateAllReminders, listReminderAnalytics } from "../controllers/reminderController.js";
import { authorize, protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect, authorize("admin"));
router.post("/generate-all", generateAllReminders);
router.get("/analytics", listReminderAnalytics);

export default router;
