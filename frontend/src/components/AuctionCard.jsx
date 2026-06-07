import { useNavigate } from "react-router-dom";
import Countdown from "../components/Countdown";
import { sampleAuctions } from "../data/auctionContent";
import { formatCurrency, resolveImage } from "../utils";

const AuctionCard = ({ auction }) => {
  const navigate = useNavigate();
  const auctionId = auction._id || auction.id;

  return (
    <article className="auction-card">
      <div className="auction-card__media">
        <img
          src={resolveImage(auction.image || auction.images?.[0])}
          alt={auction.title}
          className="w-full h-40 object-cover rounded-lg"
        />
      </div>
      <div className="auction-card__body">
        <h3>{auction.title}</h3>
        <div className="auction-card__details auction-card__details--stacked">
          <div>
            <span>Current Bid</span>
            <p className="auction-card__price">{formatCurrency(auction.currentBid || 0)}</p>
          </div>
          <div>
            <span>Time Remaining</span>
            <strong><Countdown endTime={auction.endTime} /></strong>
          </div>
        </div>
        <span className="auction-card__category">{auction.category}</span>
        <span className="auction-card__bids">{auction.bidCount ?? auction.bids ?? 0} bids</span>
        <button
          type="button"
          onClick={() => navigate(`/auction/${auctionId}`)}
          className="auction-card__button auction-card__button--full"
        >
          Place Bid
        </button>
      </div>
    </article>
  );
};

export const AuctionCardGrid = ({ auctions = sampleAuctions }) => (
  <div className="auction-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {auctions.map((auction) => (
      <AuctionCard key={auction._id || auction.id} auction={auction} />
    ))}
  </div>
);

export default AuctionCard;
