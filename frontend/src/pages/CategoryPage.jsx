import { Link, useParams } from "react-router-dom";
import { AuctionCardGrid } from "../components/AuctionCard";
import { categoryNameBySlug } from "../data/auctionContent";

const matchesSearch = (auction, query) =>
  auction.title.toLowerCase().includes(query) ||
  auction.category.toLowerCase().includes(query) ||
  (auction.description && auction.description.toLowerCase().includes(query)) ||
  (auction.tags && auction.tags.join(" ").toLowerCase().includes(query));

const CategoryPage = ({ searchQuery, auctions = [] }) => {
  const { slug } = useParams();
  const categoryName = categoryNameBySlug[slug];

  if (!categoryName) {
    return (
      <main className="page page--inner max-w-6xl mx-auto px-6">
        <section className="content-card max-w-6xl mx-auto px-6 py-10">
          <div className="empty-state-card">
            <h3>Category not found</h3>
            <p>Try browsing all live auctions instead.</p>
            <Link to="/live-auctions" className="hero-button">Browse Auctions</Link>
          </div>
        </section>
      </main>
    );
  }

  const categoryAuctions = auctions.filter(
    (auction) => auction.category?.toLowerCase() === categoryName.toLowerCase()
  );

  const query = searchQuery.trim().toLowerCase();
  const exactMatches = query
    ? categoryAuctions.filter((auction) => matchesSearch(auction, query))
    : categoryAuctions;
  const auctionsToShow = exactMatches.length > 0 ? exactMatches : categoryAuctions;

  return (
    <main className="page page--inner max-w-6xl mx-auto px-6 category-page">
      <section className="content-card max-w-6xl mx-auto px-6 py-10">
        <div className="section-heading section-heading--stacked">
          <h1>{categoryName}</h1>
          <p>{categoryAuctions.length} auctions available in this category.</p>
        </div>

        {query && exactMatches.length === 0 ? (
          <div className="empty-state-card empty-state-card--soft">
            <h3>No exact matches found. Showing similar auctions.</h3>
            <p>Browse the full {categoryName} selection below.</p>
          </div>
        ) : null}

        <AuctionCardGrid auctions={auctionsToShow} />
      </section>
    </main>
  );
};

export default CategoryPage;
