import { Order } from "../models/Order.js";

export const getMyOrders = async (req, res) => {
  const purchases = await Order.find({ buyerId: req.user._id })
    .sort({ createdAt: -1 })
    .populate("auctionId", "title images category status paymentStatus currentBid")
    .populate("sellerId", "name avatar email")
    .populate("buyerId", "name avatar email");

  const sales = await Order.find({ sellerId: req.user._id })
    .sort({ createdAt: -1 })
    .populate("auctionId", "title images category status paymentStatus currentBid")
    .populate("sellerId", "name avatar email")
    .populate("buyerId", "name avatar email");

  res.json({ purchases, sales });
};
