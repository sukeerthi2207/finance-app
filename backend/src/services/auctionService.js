import { Auction } from "../models/Auction.js";
import { Bid } from "../models/Bid.js";
import { Order } from "../models/Order.js";
import { User } from "../models/User.js";
import { getIo } from "../config/socket.js";
import { sendMail } from "../utils/mailer.js";

export const populateAuction = (query) =>
  query
    .populate("seller", "name avatar email")
    .populate("highestBidder", "name avatar email")
    .populate("winnerId", "name avatar email");

export const serializeAuction = (auctionDoc) => {
  const auction = auctionDoc.toObject ? auctionDoc.toObject() : auctionDoc;
  return {
    ...auction,
    winner: auction.winnerId || null,
    minimumNextBid: Number(auction.currentBid || 0) + Number(auction.minimumBidIncrement || 0)
  };
};

export const serializeBid = (bidDoc) => {
  const bid = bidDoc.toObject ? bidDoc.toObject() : bidDoc;
  return {
    ...bid,
    bidder: bid.userId || bid.bidder,
    auction: bid.auctionId || bid.auction,
    amount: bid.bidAmount || bid.amount,
    createdAt: bid.timestamp || bid.createdAt || bid.updatedAt,
    timestamp: bid.timestamp || bid.createdAt || bid.updatedAt
  };
};

export const notifyUser = async ({ userId, type, message, auctionId }) => {
  if (!userId) {
    return;
  }

  const user = await User.findById(userId);
  if (!user) {
    return;
  }

  user.notifications.unshift({ type, message, auction: auctionId });
  user.notifications = user.notifications.slice(0, 25);
  await user.save();

  const io = getIo();
  if (io) {
    io.to(`user:${userId}`).emit("notification", user.notifications[0]);
  }
};

const sendAuctionWonEmails = async (auctionDoc) => {
  const auction = serializeAuction(auctionDoc);
  const winner = auction.winner;
  const seller = auction.seller;
  const subject = "You won the auction!";
  const paymentDestination = `${process.env.CLIENT_URL || "http://localhost:5173"}/auction/${auction._id}`;
  const text = `Congratulations!\nYou won the auction for "${auction.title}".\n\nWinning Bid: $${auction.currentBid}\n\nComplete your payment here: ${paymentDestination}`;

  if (winner?.email) {
    await sendMail({
      to: winner.email,
      subject,
      text
    });
  }

  if (seller?.email) {
    await sendMail({
      to: seller.email,
      subject: `Auction ended: ${auction.title}`,
      text: `Your auction for ${auction.title} has ended.\n\nWinning bid: $${auction.currentBid}\nWinner: ${winner?.name || "No winner"}.`
    });
  }
};

const sendOutbidEmail = async ({ user, auctionTitle, bidAmount }) => {
  if (!user?.email) {
    return;
  }

  await sendMail({
    to: user.email,
    subject: `You've been outbid on ${auctionTitle}`,
    text: `Another bidder has placed a higher offer on "${auctionTitle}".\n\nLatest bid: $${bidAmount}\n\nReturn to the auction page if you'd like to bid again.`
  });
};

const sendPaymentCompletedEmails = async ({ auction, order }) => {
  const auctionLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/auction/${auction._id}`;

  if (auction.winner?.email) {
    await sendMail({
      to: auction.winner.email,
      subject: `Payment confirmed for ${auction.title}`,
      text: `Your payment for "${auction.title}" has been confirmed.\n\nAmount paid: $${order.price}\n\nYou can review your order here: ${auctionLink}`
    });
  }

  if (auction.seller?.email) {
    await sendMail({
      to: auction.seller.email,
      subject: `Payment received for ${auction.title}`,
      text: `Payment has been completed for "${auction.title}".\n\nPaid amount: $${order.price}\nBuyer: ${auction.winner?.name || "Winning bidder"}\n\nPlease prepare the item for fulfillment.`
    });
  }
};

export const closeExpiredAuctions = async () => {
  const expiredAuctions = await Auction.find({
    status: "ACTIVE",
    endTime: { $lte: new Date() }
  });

  if (!expiredAuctions.length) {
    return [];
  }

  const io = getIo();
  const closedAuctions = [];

  for (const auction of expiredAuctions) {
    auction.status = "ENDED";
    auction.winnerId = auction.highestBidder || null;
    await auction.save();

    const populatedAuction = await populateAuction(Auction.findById(auction._id));
    const serializedAuction = serializeAuction(populatedAuction);
    closedAuctions.push(serializedAuction);

    if (auction.highestBidder) {
      await notifyUser({
        userId: auction.highestBidder,
        type: "WIN",
        message: `You won the auction for ${auction.title}. Complete payment to receive the item.`,
        auctionId: auction._id
      });
    }

    await notifyUser({
      userId: auction.seller,
      type: "SOLD",
      message: auction.highestBidder
        ? `${auction.title} ended with a winning bid of $${auction.currentBid}.`
        : `${auction.title} ended without any bids.`,
      auctionId: auction._id
    });

    if (auction.highestBidder) {
      await sendAuctionWonEmails(populatedAuction);
    }

    if (io) {
      io.to(`auction:${auction._id}`).emit("auctionEnded", {
        auctionId: auction._id.toString(),
        auction: serializedAuction,
        winner: serializedAuction.winner,
        status: serializedAuction.status
      });
    }
  }

  return closedAuctions;
};

export const placeAuctionBid = async ({ auctionId, user, bidAmount }) => {
  await closeExpiredAuctions();

  const auction = await populateAuction(Auction.findById(auctionId));
  if (!auction) {
    const error = new Error("Auction not found");
    error.statusCode = 404;
    throw error;
  }

  if (auction.status !== "ACTIVE" || new Date(auction.endTime) <= new Date()) {
    const error = new Error("Auction has ended");
    error.statusCode = 400;
    throw error;
  }

  if (auction.seller._id.toString() === user._id.toString()) {
    const error = new Error("Sellers cannot bid on their own item");
    error.statusCode = 400;
    throw error;
  }

  const nextMinimumBid = Number(auction.currentBid) + Number(auction.minimumBidIncrement);
  if (Number(bidAmount) < nextMinimumBid) {
    const error = new Error(`Minimum bid is ${nextMinimumBid}`);
    error.statusCode = 400;
    throw error;
  }

  const previousHighestBidderId = auction.highestBidder?._id?.toString();

  auction.currentBid = Number(bidAmount);
  auction.highestBidder = user._id;
  auction.bidCount += 1;
  await auction.save();

  const bid = await Bid.create({
    userId: user._id,
    auctionId: auction._id,
    bidAmount: Number(bidAmount),
    timestamp: new Date()
  });

  const populatedBid = await Bid.findById(bid._id).populate("userId", "name avatar email");
  const refreshedAuction = await populateAuction(Auction.findById(auction._id));
  const payload = {
    message: "Your bid has been placed successfully.",
    auction: serializeAuction(refreshedAuction),
    bid: serializeBid(populatedBid)
  };

  if (previousHighestBidderId && previousHighestBidderId !== user._id.toString()) {
    const previousHighestBidder = await User.findById(previousHighestBidderId);

    await notifyUser({
      userId: previousHighestBidderId,
      type: "OUTBID",
      message: `You were outbid on ${auction.title}.`,
      auctionId: auction._id
    });

    await sendOutbidEmail({
      user: previousHighestBidder,
      auctionTitle: auction.title,
      bidAmount: Number(bidAmount)
    });
  }

  await notifyUser({
    userId: auction.seller._id,
    type: "INFO",
    message: `${user.name} placed a bid on ${auction.title}.`,
    auctionId: auction._id
  });

  const io = getIo();
  if (io) {
    io.to(`auction:${auction._id}`).emit("bidUpdated", payload);
  }

  return payload;
};

export const ensureOrderForAuction = async (auctionDoc) => {
  const auction = auctionDoc.toObject ? auctionDoc : await populateAuction(Auction.findById(auctionDoc._id || auctionDoc));
  const serializedAuction = serializeAuction(auction);

  return Order.findOneAndUpdate(
    { auctionId: serializedAuction._id },
    {
      $setOnInsert: {
        buyerId: serializedAuction.winner?._id,
        sellerId: serializedAuction.seller._id,
        auctionId: serializedAuction._id,
        price: serializedAuction.currentBid,
        paymentStatus: "PENDING",
        deliveryStatus: "PENDING"
      }
    },
    { new: true, upsert: true }
  );
};

export const markAuctionPaid = async ({ auctionId, paymentReference, paymentProvider = "MOCK" }) => {
  const auction = await populateAuction(Auction.findById(auctionId));
  if (!auction) {
    const error = new Error("Auction not found");
    error.statusCode = 404;
    throw error;
  }

  const order = await Order.findOneAndUpdate(
    { auctionId: auction._id },
    {
      paymentStatus: "PAID",
      deliveryStatus: "PROCESSING",
      paymentReference,
      paymentProvider,
      paidAt: new Date()
    },
    { new: true }
  );

  auction.status = "PAID";
  auction.paymentStatus = "PAID";
  auction.paymentReference = paymentReference;
  auction.paymentProvider = paymentProvider;
  auction.paymentCompletedAt = new Date();
  await auction.save();

  await notifyUser({
    userId: auction.seller._id,
    type: "PAYMENT",
    message: `Payment received for ${auction.title}. Prepare the order for delivery.`,
    auctionId: auction._id
  });

  await notifyUser({
    userId: auction.winnerId?._id || auction.winnerId,
    type: "PAYMENT",
    message: `Payment confirmed for ${auction.title}. Your order is now processing.`,
    auctionId: auction._id
  });

  const refreshedAuction = serializeAuction(await populateAuction(Auction.findById(auction._id)));
  await sendPaymentCompletedEmails({ auction: refreshedAuction, order });

  const io = getIo();
  if (io) {
    io.to(`auction:${auction._id}`).emit("paymentUpdated", {
      auctionId: auction._id.toString(),
      status: "PAID"
    });
  }

  return { order, auction: refreshedAuction };
};
