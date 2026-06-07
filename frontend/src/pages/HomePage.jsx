import { Link } from "react-router-dom";
import { AuctionCardGrid } from "../components/AuctionCard";
import CategoryCard from "../components/CategoryCard";
import HowItWorks from "../components/HowItWorks";
import Newsletter from "../components/Newsletter";
import TopSellers from "../components/TopSellers";
import { categoryShowcase, heroImage } from "../data/auctionContent";

const HomePage = ({ searchQuery, filteredAuctions, hasExactSearchMatch }) => {
  const auctionsToShow = filteredAuctions;

  return (
    <main className="page max-w-6xl mx-auto px-6">
      <section className="hero-section max-w-6xl mx-auto px-6 py-10">
        <div className="hero-copy">
          <h1>
            <span>Bid Smart.</span>
            <span className="accent-text">Win Big.</span>
          </h1>
          <p>
            Discover unique items, place competitive bids, and win amazing auctions. Join thousands of buyers and sellers in the most trusted online auction platform.
          </p>
          <div className="hero-actions">
            <Link to="/live-auctions" className="hero-link">Explore Auctions</Link>
            <Link to="/live-auctions" className="hero-button">Start Bidding</Link>
          </div>
        </div>
        <div className="hero-image-wrap">
          <img src={heroImage.src} alt={heroImage.alt} className="hero-image" />
        </div>
      </section>

      <section className="category-section max-w-6xl mx-auto px-6 py-10">
        <h2>Browse by Category</h2>
        <div className="category-grid">
          {categoryShowcase.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </section>

      <section className="live-section max-w-6xl mx-auto px-6 py-10">
        <div className="section-heading">
          <h2>{searchQuery ? `Search Results for "${searchQuery}"` : "Live Auctions"}</h2>
          <Link to="/live-auctions" className="section-link">View All</Link>
        </div>
        {searchQuery && !hasExactSearchMatch ? (
          <div className="empty-state-card empty-state-card--soft">
            <h3>No exact matches found. Showing similar auctions.</h3>
            <p>Try related keywords like antiques, electronics, fashion, vehicles, art, or real estate.</p>
          </div>
        ) : null}
        <AuctionCardGrid auctions={auctionsToShow} />
      </section>

      <HowItWorks />
      <TopSellers />
      <Newsletter />
    </main>
  );
};

export default HomePage;
