import { placeAuctionBid } from "../services/auctionService.js";

export const placeBid = async (req, res) => {
  try {
    const payload = await placeAuctionBid({
      auctionId: req.body.auctionId,
      user: req.user,
      bidAmount: req.body.bidAmount
    });

    res.status(201).json(payload);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || "Unable to place bid" });
  }
};
