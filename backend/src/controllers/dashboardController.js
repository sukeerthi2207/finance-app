import { Auction } from "../models/Auction.js";
import { Bid } from "../models/Bid.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { closeExpiredAuctions } from "../services/auctionService.js";

export const getSellerDashboard = async (req, res) => {
  await closeExpiredAuctions();

  const auctions = await Auction.find({ seller: req.user._id })
    .sort({ createdAt: -1 })
    .populate("highestBidder", "name")
    .populate("winnerId", "name");

  const stats = {
    totalListings: auctions.length,
    activeListings: auctions.filter((auction) => auction.status === "ACTIVE").length,
    endedListings: auctions.filter((auction) => auction.status !== "ACTIVE").length,
    grossValue: auctions.reduce((sum, auction) => sum + auction.currentBid, 0)
  };

  res.json({
    auctions: auctions.map((auction) => ({
      ...auction.toObject(),
      winner: auction.winnerId,
      paymentStatus: auction.paymentStatus
    })),
    stats
  });
};

export const getBuyerDashboard = async (req, res) => {
  await closeExpiredAuctions();

  const bids = await Bid.find({ userId: req.user._id })
    .sort({ timestamp: -1 })
    .populate({
      path: "auctionId",
      populate: [
        { path: "seller", select: "name avatar" },
        { path: "winnerId", select: "name" },
        { path: "highestBidder", select: "name" }
      ]
    });

  const seen = new Set();
  const activeBids = [];
  const wonAuctions = [];

  bids.forEach((entry) => {
    if (!entry.auctionId || seen.has(entry.auctionId._id.toString())) {
      return;
    }

    seen.add(entry.auctionId._id.toString());

    if (entry.auctionId.status === "ACTIVE") {
      activeBids.push(entry.auctionId);
    }

    if (["ENDED", "PAID"].includes(entry.auctionId.status) && entry.auctionId.winnerId?._id?.toString() === req.user._id.toString()) {
      wonAuctions.push(entry.auctionId);
    }
  });

  const orders = await Order.find({ buyerId: req.user._id })
    .sort({ createdAt: -1 })
    .populate("auctionId", "title category currentBid paymentStatus status");

  const user = await User.findById(req.user._id).select("notifications");

  res.json({
    activeBids,
    wonAuctions,
    orders,
    notifications: user?.notifications || []
  });
};
