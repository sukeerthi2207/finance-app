import { Auction } from "../models/Auction.js";
import { Order } from "../models/Order.js";
import { createPaymentOrder, verifyPaymentReference } from "../utils/payment.js";
import {
  closeExpiredAuctions,
  ensureOrderForAuction,
  markAuctionPaid,
  populateAuction,
  serializeAuction
} from "../services/auctionService.js";

export const createOrder = async (req, res) => {
  await closeExpiredAuctions();

  const { auctionId } = req.body;
  const auction = await populateAuction(Auction.findById(auctionId));

  if (!auction) {
    return res.status(404).json({ message: "Auction not found" });
  }

  const winnerId = auction.winnerId?._id?.toString() || auction.winnerId?.toString();
  if (!winnerId || winnerId !== req.user._id.toString()) {
    return res.status(403).json({ message: "Only the winning bidder can pay for this auction" });
  }

  if (auction.status === "PAID") {
    const order = await Order.findOne({ auctionId: auction._id });
    return res.json({
      message: "Auction already paid",
      paymentLink: order?.paymentLink,
      order,
      auction: serializeAuction(auction)
    });
  }

  const order = await ensureOrderForAuction(auction);
  const payment = await createPaymentOrder({ auction, order });

  order.paymentProvider = payment.provider;
  order.paymentReference = payment.paymentReference;
  order.paymentLink = payment.paymentLink;
  await order.save();

  auction.paymentProvider = payment.provider;
  auction.paymentReference = payment.paymentReference;
  auction.paymentLink = payment.paymentLink;
  await auction.save();

  res.status(201).json({
    paymentLink: payment.paymentLink,
    paymentReference: payment.paymentReference,
    provider: payment.provider,
    order,
    auction: serializeAuction(auction)
  });
};

export const confirmOrderPayment = async (req, res) => {
  const { auctionId, paymentReference } = req.body;
  const auction = await populateAuction(Auction.findById(auctionId));

  if (!auction) {
    return res.status(404).json({ message: "Auction not found" });
  }

  const winnerId = auction.winnerId?._id?.toString() || auction.winnerId?.toString();
  if (!winnerId || winnerId !== req.user._id.toString()) {
    return res.status(403).json({ message: "Only the winning bidder can confirm payment" });
  }

  const paymentStatus = await verifyPaymentReference(paymentReference || auction.paymentReference);
  if (!paymentStatus.paid) {
    return res.status(400).json({ message: "Payment has not completed yet" });
  }

  const result = await markAuctionPaid({
    auctionId: auction._id,
    paymentReference: paymentReference || auction.paymentReference,
    paymentProvider: paymentStatus.provider
  });

  res.json({
    message: "Payment confirmed successfully",
    order: result.order,
    auction: result.auction
  });
};
