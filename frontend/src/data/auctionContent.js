import gallerySculptureImage from "../assets/gallery-sculpture-piece.svg";

export const heroImage = {
  src: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=80",
  alt: "Luxury classic car in an auction showroom"
};

export const categoryDefinitions = [
  {
    id: "electronics",
    name: "Electronics",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "antiques",
    name: "Antiques",
    image: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "art-collectibles",
    name: "Art & Collectibles",
    image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "vehicles",
    name: "Vehicles",
    image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "fashion",
    name: "Fashion",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "real-estate",
    name: "Real Estate",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=900&q=80"
  }
];

export const categoryNameBySlug = Object.fromEntries(categoryDefinitions.map((category) => [category.id, category.name]));

const buildAuction = (id, title, image, currentBid, hoursRemaining, category, extra = {}) => ({
  id,
  title,
  image,
  currentBid,
  category,
  favorite: false,
  bids: extra.bids ?? 0,
  description: extra.description || "",
  tags: extra.tags || [],
  endTime: new Date(Date.now() + hoursRemaining * 60 * 60 * 1000).toISOString(),
  ...extra
});

const auctionSeeds = [
  { title: "Sony PlayStation 5 Bundle", category: "Electronics", image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=1200&q=80", currentBid: 760, bids: 18, hoursRemaining: 4.2, description: "Complete PS5 gaming bundle with controller and premium accessories.", tags: ["electronics", "console", "gaming", "playstation"] },
  { title: "Gaming Laptop RTX Series", category: "Electronics", image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80", currentBid: 1750, bids: 27, hoursRemaining: 6.4, description: "High performance gaming laptop packed with electronics power for creators and gamers.", tags: ["electronics", "laptop", "gaming", "computer", "gadget"] },
  { title: "Apple MacBook Pro M3", category: "Electronics", image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80", currentBid: 2140, bids: 14, hoursRemaining: 9.1, description: "Latest MacBook Pro workstation for editing, coding, and creative workflows.", tags: ["electronics", "macbook", "apple", "laptop"] },
  { title: "Samsung 4K Smart TV", category: "Electronics", image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=1200&q=80", currentBid: 980, bids: 11, hoursRemaining: 7.8, description: "Ultra HD smart television with premium streaming and cinematic display quality.", tags: ["electronics", "tv", "smart tv", "home entertainment"] },
  { title: "Canon Mirrorless Camera Kit", category: "Electronics", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80", currentBid: 1320, bids: 9, hoursRemaining: 3.7, description: "Professional camera kit for content creators and photography enthusiasts.", tags: ["electronics", "camera", "canon", "photography"] },
  { title: "Bose Noise Cancelling Headphones", category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80", currentBid: 420, bids: 16, hoursRemaining: 2.5, description: "Premium headphones with immersive audio and travel-ready comfort.", tags: ["electronics", "audio", "headphones", "bose"] },
  { title: "DJI Drone Creator Edition", category: "Electronics", image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?auto=format&fit=crop&w=1200&q=80", currentBid: 1560, bids: 13, hoursRemaining: 5.9, description: "Compact aerial drone with cinematic flight controls and 4K capture.", tags: ["electronics", "drone", "camera", "creator"] },

  { title: "Vintage Rolex Watch", category: "Antiques", image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1200&q=80", currentBid: 1200, bids: 14, hoursRemaining: 2.25, description: "Luxury collectible vintage watch with timeless Rolex styling for antique lovers.", tags: ["watch", "luxury", "antique", "collectible", "vintage"] },
  { title: "Vintage Pocket Watch", category: "Antiques", image: "https://images.unsplash.com/photo-1518546305927-5a555bb7020d?auto=format&fit=crop&w=1200&q=80", currentBid: 120, bids: 18, hoursRemaining: 3.42, description: "Elegant antique pocket watch with collectible craftsmanship and heritage styling.", tags: ["antique", "watch", "pocket watch", "collectible", "vintage"] },
  { title: "Antique Wall Clock", category: "Antiques", image: "https://images.unsplash.com/photo-1501139083538-0139583c060f?auto=format&fit=crop&w=1200&q=80", currentBid: 680, bids: 10, hoursRemaining: 8.5, description: "Decorative wall clock with vintage detailing and classic mechanical charm.", tags: ["antique", "clock", "wall decor", "collectible"] },
  { title: "Victorian Tea Set", category: "Antiques", image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=80", currentBid: 840, bids: 7, hoursRemaining: 6.8, description: "Porcelain tea service from a Victorian inspired estate collection.", tags: ["antique", "tea set", "porcelain", "estate"] },
  { title: "Old Painting Collection", category: "Antiques", image: "https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1200&q=80", currentBid: 2050, bids: 12, hoursRemaining: 10.4, description: "Historic painting set with rich tones and decorative heritage appeal.", tags: ["antique", "old painting", "collection", "heritage"] },
  { title: "Brass Telescope Display", category: "Antiques", image: "https://images.unsplash.com/photo-1465101046530-73398c7f28ca?auto=format&fit=crop&w=1200&q=80", currentBid: 540, bids: 6, hoursRemaining: 4.9, description: "Antique brass telescope piece perfect for collectors and vintage interiors.", tags: ["antique", "brass", "telescope", "collectible"] },
  { title: "Classic Writing Desk", category: "Antiques", image: "https://images.unsplash.com/photo-1517705008128-361805f42e86?auto=format&fit=crop&w=1200&q=80", currentBid: 1450, bids: 8, hoursRemaining: 11.2, description: "Solid wood writing desk with antique finish and collector appeal.", tags: ["antique", "desk", "furniture", "vintage"] },

  { title: "Modern Abstract Painting", category: "Art & Collectibles", image: "https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1200&q=80", currentBid: 2400, bids: 9, hoursRemaining: 4.1, description: "Original abstract wall art and collectible painting for modern gallery interiors.", tags: ["art", "painting", "collectibles", "gallery", "canvas"] },
  { title: "Signed Street Art Print", category: "Art & Collectibles", image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80", currentBid: 560, bids: 17, hoursRemaining: 5.3, description: "Limited signed street art print with bold collectible energy.", tags: ["art", "print", "collectible", "street art"] },
  { title: "Rare Comic Book Issue", category: "Art & Collectibles", image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&w=1200&q=80", currentBid: 480, bids: 13, hoursRemaining: 7.1, description: "Rare collector comic issue preserved in excellent condition.", tags: ["collectibles", "comic", "rare", "memorabilia"] },
  { title: "Gallery Sculpture Piece", category: "Art & Collectibles", image: gallerySculptureImage, currentBid: 3190, bids: 5, hoursRemaining: 12.6, description: "Statement sculpture designed for gallery style interior spaces.", tags: ["art", "sculpture", "gallery", "collectible"] },
  { title: "Limited Vinyl Record Set", category: "Art & Collectibles", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=1200&q=80", currentBid: 390, bids: 22, hoursRemaining: 3.4, description: "Curated vinyl record collection for music lovers and pop culture collectors.", tags: ["collectibles", "vinyl", "record", "music"] },
  { title: "Handmade Ceramic Artwork", category: "Art & Collectibles", image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80", currentBid: 730, bids: 8, hoursRemaining: 6.6, description: "Unique ceramic art piece handcrafted for contemporary collectors.", tags: ["art", "ceramic", "handmade", "decor"] },
  { title: "Film Poster Memorabilia", category: "Art & Collectibles", image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80", currentBid: 610, bids: 15, hoursRemaining: 9.8, description: "Collector poster lot with iconic cinema artwork and memorabilia appeal.", tags: ["collectibles", "poster", "movie", "memorabilia"] },

  { title: "Classic Mustang Car", category: "Vehicles", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80", currentBid: 28500, bids: 24, hoursRemaining: 5.5, description: "Highly desirable vintage Mustang with collector grade restoration.", tags: ["car", "vehicle", "mustang", "classic car"] },
  { title: "Vintage Harley Davidson", category: "Vehicles", image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1200&q=80", currentBid: 16400, bids: 19, hoursRemaining: 6.2, description: "Iconic Harley Davidson motorcycle for vintage bike enthusiasts.", tags: ["vehicle", "motorcycle", "harley", "bike"] },
  { title: "Tesla Model 3", category: "Vehicles", image: "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80", currentBid: 34200, bids: 12, hoursRemaining: 8.3, description: "Electric sedan with premium range, autopilot features, and clean design.", tags: ["vehicle", "tesla", "electric car", "car"] },
  { title: "Collector Porsche Coupe", category: "Vehicles", image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=80", currentBid: 45100, bids: 11, hoursRemaining: 9.6, description: "Luxury sports coupe for collectors seeking a standout performance car.", tags: ["vehicle", "porsche", "sports car", "luxury car"] },
  { title: "Land Rover Defender", category: "Vehicles", image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80", currentBid: 27100, bids: 14, hoursRemaining: 4.7, description: "Adventure ready Defender with rugged style and premium utility.", tags: ["vehicle", "suv", "land rover", "off road"] },
  { title: "Ducati Superbike Edition", category: "Vehicles", image: "https://images.unsplash.com/photo-1503736334956-4c8f8e92946d?auto=format&fit=crop&w=1200&q=80", currentBid: 18900, bids: 16, hoursRemaining: 3.9, description: "High performance Ducati motorcycle built for sport riding enthusiasts.", tags: ["vehicle", "ducati", "motorbike", "superbike"] },
  { title: "Luxury Yacht Tender", category: "Vehicles", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80", currentBid: 53000, bids: 4, hoursRemaining: 11.5, description: "Premium tender boat for collectors and luxury marine buyers.", tags: ["vehicle", "boat", "yacht", "marine"] },

  { title: "Louis Vuitton Bag", category: "Fashion", image: "https://images.unsplash.com/photo-1594223274512-ad4803739b7c?auto=format&fit=crop&w=1200&q=80", currentBid: 1650, bids: 22, hoursRemaining: 1.8, description: "Luxury designer handbag with iconic fashion house styling.", tags: ["fashion", "bag", "louis vuitton", "designer"] },
  { title: "Gucci Belt", category: "Fashion", image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=1200&q=80", currentBid: 420, bids: 15, hoursRemaining: 4.6, description: "Premium fashion belt from Gucci with statement buckle design.", tags: ["fashion", "belt", "gucci", "designer"] },
  { title: "Nike Limited Sneakers", category: "Fashion", image: "https://images.unsplash.com/photo-1543508282-6319a3e2621f?auto=format&fit=crop&w=1200&q=80", currentBid: 520, bids: 31, hoursRemaining: 2.2, description: "Limited release sneakers in collectible condition for streetwear fans.", tags: ["fashion", "sneakers", "nike", "streetwear"] },
  { title: "Designer Leather Bag", category: "Fashion", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80", currentBid: 950, bids: 16, hoursRemaining: 1.8, description: "Premium fashion handbag with designer leather finish for luxury style buyers.", tags: ["fashion", "bag", "handbag", "designer", "luxury"] },
  { title: "Cartier Sunglasses", category: "Fashion", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=80", currentBid: 610, bids: 8, hoursRemaining: 7.4, description: "Luxury eyewear with statement design and collectible appeal.", tags: ["fashion", "sunglasses", "cartier", "luxury"] },
  { title: "Hermes Silk Scarf", category: "Fashion", image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80", currentBid: 390, bids: 9, hoursRemaining: 5.8, description: "Elegant silk scarf with vibrant print from a premium fashion house.", tags: ["fashion", "scarf", "hermes", "luxury"] },
  { title: "Rolex Oyster Bracelet", category: "Fashion", image: "https://images.unsplash.com/photo-1612817159949-195b6eb9e31a?auto=format&fit=crop&w=1200&q=80", currentBid: 2100, bids: 13, hoursRemaining: 10.1, description: "Luxury accessory piece for watch collectors and fashion buyers.", tags: ["fashion", "rolex", "watch", "accessory"] },

  { title: "Luxury Apartment Listing", category: "Real Estate", image: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80", currentBid: 320000, bids: 7, hoursRemaining: 12.2, description: "Prime real estate opportunity with a luxury apartment listing in a premium district.", tags: ["real estate", "property", "apartment", "home", "listing"] },
  { title: "Beachfront Villa", category: "Real Estate", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80", currentBid: 890000, bids: 5, hoursRemaining: 15.4, description: "Luxury beachfront villa with panoramic sea views and private outdoor living.", tags: ["real estate", "villa", "beachfront", "property"] },
  { title: "City Office Space", category: "Real Estate", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80", currentBid: 540000, bids: 6, hoursRemaining: 13.1, description: "Flexible commercial office space in a prime downtown business district.", tags: ["real estate", "office", "commercial", "city property"] },
  { title: "Penthouse Skyline Suite", category: "Real Estate", image: "https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80", currentBid: 1250000, bids: 4, hoursRemaining: 18.6, description: "Top floor penthouse with skyline views and luxury interior finishes.", tags: ["real estate", "penthouse", "luxury apartment", "property"] },
  { title: "Suburban Family Home", category: "Real Estate", image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=80", currentBid: 430000, bids: 10, hoursRemaining: 14.3, description: "Move in ready family home with garden space and quiet neighborhood charm.", tags: ["real estate", "house", "family home", "property"] },
  { title: "Mountain Cabin Retreat", category: "Real Estate", image: "https://images.unsplash.com/photo-1448630360428-65456885c650?auto=format&fit=crop&w=1200&q=80", currentBid: 280000, bids: 8, hoursRemaining: 16.8, description: "Rustic cabin retreat surrounded by nature and scenic mountain views.", tags: ["real estate", "cabin", "mountain", "retreat"] },
  { title: "Retail Corner Showroom", category: "Real Estate", image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80", currentBid: 610000, bids: 3, hoursRemaining: 20.2, description: "High visibility retail showroom perfect for premium brand exposure.", tags: ["real estate", "retail", "showroom", "commercial"] }
];

export const sampleAuctions = auctionSeeds.map((auction, index) =>
  buildAuction(index + 1, auction.title, auction.image, auction.currentBid, auction.hoursRemaining, auction.category, {
    bids: auction.bids,
    description: auction.description,
    tags: auction.tags
  })
);

export const categoryShowcase = [
  {
    ...categoryDefinitions[0],
    count: 755
  },
  {
    ...categoryDefinitions[1],
    count: 512
  },
  {
    ...categoryDefinitions[2],
    count: 642
  },
  {
    ...categoryDefinitions[3],
    count: 388
  },
  {
    ...categoryDefinitions[4],
    count: 884
  },
  {
    ...categoryDefinitions[5],
    count: 999
  }
];






