import { useEffect, useState } from "react";
import api from "../api/client";
import Countdown from "../components/Countdown";
import { formatCurrency } from "../utils";

const SellerDashboardPage = () => {
  const [data, setData] = useState({ auctions: [], stats: {} });
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      const { data: response } = await api.get("/dashboard/seller");
      setData(response);
    };

    loadDashboard().catch((requestError) => {
      setError(requestError.response?.data?.message || "Unable to load seller dashboard");
    });
  }, []);

  return (
    <main className="page-shell">
      <section className="section">
        <div className="section__header">
          <h1>Seller dashboard</h1>
          <p>Track live listings, watch bidding momentum, and monitor closed auctions.</p>
        </div>
        {error ? <p className="error-text">{error}</p> : null}
        <div className="stats-row">
          <div className="panel"><small>Total listings</small><strong>{data.stats.totalListings || 0}</strong></div>
          <div className="panel"><small>Active listings</small><strong>{data.stats.activeListings || 0}</strong></div>
          <div className="panel"><small>Closed listings</small><strong>{data.stats.endedListings || 0}</strong></div>
          <div className="panel"><small>Gross value</small><strong>{formatCurrency(data.stats.grossValue || 0)}</strong></div>
        </div>
        <div className="table panel">
          {data.auctions.length ? data.auctions.map((auction) => (
            <div key={auction._id} className="table-row">
              <div>
                <strong>{auction.title}</strong>
                <small>{auction.category}</small>
              </div>
              <div>
                <strong>{formatCurrency(auction.currentBid)}</strong>
                <small>{auction.bidCount} bids</small>
              </div>
              <div>
                <strong>{auction.highestBidder?.name || "No bids yet"}</strong>
                <small>{auction.status === "ACTIVE" ? <Countdown endTime={auction.endTime} /> : auction.status}</small>
              </div>
              <div>
                <strong>{auction.winner?.name || "-"}</strong>
                <small>{auction.paymentStatus || "PENDING"}</small>
              </div>
            </div>
          )) : <p className="muted">No auctions created yet.</p>}
        </div>
      </section>
    </main>
  );
};

export default SellerDashboardPage;
