import mongoose from "mongoose";

const auctionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Electronics",
        "Fashion",
        "Vehicles",
        "Collectibles",
        "Home & Garden",
        "Sports",
        "Antiques",
        "Art & Collectibles",
        "Real Estate"
      ]
    },
    condition: {
      type: String,
      default: "Used"
    },
    images: {
      type: [String],
      validate: [(images) => images.length > 0, "At least one image is required"]
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    startingPrice: {
      type: Number,
      required: true,
      min: 0
    },
    currentBid: {
      type: Number,
      required: true,
      min: 0
    },
    minimumBidIncrement: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },
    bidCount: {
      type: Number,
      default: 0
    },
    highestBidder: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    winnerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    featured: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      enum: ["ACTIVE", "ENDED", "PAID"],
      default: "ACTIVE"
    },
    paymentStatus: {
      type: String,
      enum: ["PENDING", "PAID"],
      default: "PENDING"
    },
    paymentProvider: {
      type: String,
      enum: ["STRIPE", "MOCK"],
      default: "MOCK"
    },
    paymentReference: String,
    paymentLink: String,
    paymentCompletedAt: Date,
    startTime: {
      type: Date,
      default: Date.now
    },
    endTime: {
      type: Date,
      required: true
    },
    shippingInfo: {
      type: String,
      default: "Free tracked shipping"
    },
    location: {
      type: String,
      default: "Global"
    },
    watchers: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

auctionSchema.index({ title: "text", description: "text", category: "text" });
auctionSchema.index({ status: 1, endTime: 1 });

export const Auction = mongoose.model("Auction", auctionSchema);
