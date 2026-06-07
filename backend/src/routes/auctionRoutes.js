import express from "express";
import {
  createAuction,
  getAuctionById,
  getHighlights,
  listAuctions,
  placeBid,
  updateAuction,
  upload
} from "../controllers/auctionController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/highlights", getHighlights);
router.get("/", listAuctions);
router.get("/:id", getAuctionById);
router.post("/", protect, upload.array("images", 6), createAuction);
router.patch("/:id", protect, upload.array("images", 6), updateAuction);
router.post("/:id/bids", protect, placeBid);

export default router;
