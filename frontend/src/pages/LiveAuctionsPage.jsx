import { AuctionCardGrid } from "../components/AuctionCard";

const LiveAuctionsPage = ({ searchQuery, filteredAuctions, hasExactSearchMatch }) => {
  const auctions = filteredAuctions;

  return (
    <main className="page page--inner max-w-6xl mx-auto px-6">
      <section className="content-card max-w-6xl mx-auto px-6 py-10">
        <div className="section-heading section-heading--stacked">
          <h1>{searchQuery ? `Results for "${searchQuery}"` : "Live Auctions"}</h1>
          <p>Browse active listings and place bids on premium items in real time.</p>
        </div>

        {searchQuery && !hasExactSearchMatch ? (
          <div className="empty-state-card empty-state-card--soft">
            <h3>No exact matches found. Showing similar auctions.</h3>
            <p>Search works across titles, categories, descriptions, and auction tags.</p>
          </div>
        ) : null}

        <AuctionCardGrid auctions={auctions} />
      </section>
    </main>
  );
};

export default LiveAuctionsPage;
