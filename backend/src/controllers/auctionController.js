import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import { Auction } from "../models/Auction.js";
import { Bid } from "../models/Bid.js";
import {
  closeExpiredAuctions,
  placeAuctionBid,
  populateAuction,
  serializeAuction,
  serializeBid
} from "../services/auctionService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: (_, __, cb) => {
    cb(null, path.resolve(__dirname, "../../uploads"));
  },
  filename: (_, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  }
});

export const upload = multer({ storage });

const categories = [
  "Electronics",
  "Fashion",
  "Vehicles",
  "Collectibles",
  "Home & Garden",
  "Sports",
  "Antiques",
  "Art & Collectibles",
  "Real Estate"
];

export { closeExpiredAuctions };

export const getHighlights = async (req, res) => {
  await closeExpiredAuctions();

  const featured = await populateAuction(
    Auction.find({ status: "ACTIVE", featured: true }).sort({ createdAt: -1 }).limit(4)
  );
  const trending = await populateAuction(
    Auction.find({ status: "ACTIVE" }).sort({ bidCount: -1, currentBid: -1 }).limit(8)
  );
  const categoryGroups = await Promise.all(
    categories.map(async (category) => {
      const items = await populateAuction(
        Auction.find({ status: "ACTIVE", category }).sort({ createdAt: -1 }).limit(4)
      );
      return { category, items: items.map(serializeAuction) };
    })
  );

  res.json({
    featured: featured.map(serializeAuction),
    trending: trending.map(serializeAuction),
    categories: categoryGroups
  });
};

export const listAuctions = async (req, res) => {
  await closeExpiredAuctions();

  const { q, category, status = "ACTIVE", sort = "endingSoon" } = req.query;
  const filter = {};

  if (status && status !== "ALL") {
    filter.status = status;
  }

  if (category && category !== "All") {
    filter.category = category;
  }

  if (q) {
    filter.$text = { $search: q };
  }

  const sortMap = {
    newest: { createdAt: -1 },
    highestBid: { currentBid: -1 },
    endingSoon: { endTime: 1 },
    popular: { bidCount: -1 }
  };

  const auctions = await populateAuction(Auction.find(filter).sort(sortMap[sort] || sortMap.endingSoon));
  res.json(auctions.map(serializeAuction));
};

export const getAuctionById = async (req, res) => {
  await closeExpiredAuctions();

  const auction = await populateAuction(Auction.findById(req.params.id));
  if (!auction) {
    return res.status(404).json({ message: "Auction not found" });
  }

  const bids = await Bid.find({ auctionId: auction._id })
    .sort({ timestamp: -1 })
    .populate("userId", "name avatar email");

  res.json({
    auction: serializeAuction(auction),
    bids: bids.map(serializeBid)
  });
};

export const createAuction = async (req, res) => {
  const images = (req.files || []).map((file) => `/uploads/${file.filename}`);
  const {
    title,
    description,
    category,
    condition,
    startingPrice,
    minimumBidIncrement,
    startTime,
    endTime,
    shippingInfo,
    location,
    featured
  } = req.body;

  if (!images.length) {
    return res.status(400).json({ message: "At least one image is required" });
  }

  const auction = await Auction.create({
    title,
    description,
    category,
    condition,
    images,
    seller: req.user._id,
    startingPrice: Number(startingPrice),
    currentBid: Number(startingPrice),
    minimumBidIncrement: Number(minimumBidIncrement),
    startTime: startTime || new Date(),
    endTime,
    shippingInfo,
    location,
    featured: featured === "true" || featured === true
  });

  const populated = await populateAuction(Auction.findById(auction._id));
  res.status(201).json(serializeAuction(populated));
};

export const updateAuction = async (req, res) => {
  const auction = await Auction.findById(req.params.id);

  if (!auction) {
    return res.status(404).json({ message: "Auction not found" });
  }

  if (auction.seller.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not allowed" });
  }

  const updates = [
    "title",
    "description",
    "category",
    "condition",
    "minimumBidIncrement",
    "startTime",
    "endTime",
    "shippingInfo",
    "location"
  ];

  updates.forEach((field) => {
    if (req.body[field] !== undefined) {
      auction[field] = req.body[field];
    }
  });

  const newImages = (req.files || []).map((file) => `/uploads/${file.filename}`);
  if (newImages.length) {
    auction.images = newImages;
  }

  await auction.save();
  const populated = await populateAuction(Auction.findById(auction._id));
  res.json(serializeAuction(populated));
};

export const placeBid = async (req, res) => {
  try {
    const payload = await placeAuctionBid({
      auctionId: req.params.id,
      user: req.user,
      bidAmount: req.body.amount ?? req.body.bidAmount
    });

    res.status(201).json(payload);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message || "Unable to place bid" });
  }
};
