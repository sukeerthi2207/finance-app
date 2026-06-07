import { useEffect, useState } from "react";
import api from "../api/client";
import NotificationPanel from "../components/NotificationPanel";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatCurrency } from "../utils";

const BuyerDashboardPage = () => {
  const { user, refreshUser } = useAuth();
  const socket = useSocket(user?._id || user?.id);
  const [data, setData] = useState({ activeBids: [], wonAuctions: [], notifications: [], orders: [] });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    const { data: response } = await api.get("/dashboard/buyer");
    setData(response);
  };

  useEffect(() => {
    loadDashboard().catch((requestError) => {
      setError(requestError.response?.data?.message || "Unable to load dashboard");
    });
  }, []);

  useEffect(() => {
    if (!socket) {
      return;
    }

    const onNotification = (notification) => {
      setData((current) => ({ ...current, notifications: [notification, ...current.notifications] }));
      refreshUser();
    };

    socket.on("notification", onNotification);
    return () => socket.off("notification", onNotification);
  }, [refreshUser, socket]);

  const confirmPayment = async (auctionId, paymentReference) => {
    setError("");
    setMessage("");

    try {
      const { data: response } = await api.post("/payment/confirm", { auctionId, paymentReference });
      setMessage(response.message || "Payment confirmed successfully.");
      await loadDashboard();
      refreshUser();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to confirm payment");
    }
  };

  return (
    <main className="page-shell">
      <section className="section">
        <div className="section__header">
          <h1>Buyer dashboard</h1>
          <p>Keep tabs on active bids, winning outcomes, and auction alerts in one place.</p>
        </div>
        {message ? <p className="success-text">{message}</p> : null}
        {error ? <p className="error-text">{error}</p> : null}
        <div className="dashboard-grid">
          <div className="panel">
            <h3>Active bids</h3>
            {data.activeBids.length ? data.activeBids.map((auction) => (
              <div key={auction._id} className="table-row compact-row">
                <div>
                  <strong>{auction.title}</strong>
                  <small>{auction.category}</small>
                </div>
                <strong>{formatCurrency(auction.currentBid)}</strong>
              </div>
            )) : <p className="muted">No active bids yet.</p>}
          </div>
          <div className="panel">
            <h3>Won auctions</h3>
            {data.wonAuctions.length ? data.wonAuctions.map((auction) => (
              <div key={auction._id} className="table-row compact-row compact-row--stacked">
                <div>
                  <strong>{auction.title}</strong>
                  <small>{auction.category}</small>
                </div>
                <div>
                  <strong>{formatCurrency(auction.currentBid)}</strong>
                  <small>{auction.status === "PAID" ? "Paid" : "Awaiting payment"}</small>
                </div>
                {auction.status !== "PAID" ? (
                  <button type="button" className="button button--secondary" onClick={() => confirmPayment(auction._id, auction.paymentReference)}>
                    Confirm Payment
                  </button>
                ) : null}
              </div>
            )) : <p className="muted">No won auctions yet.</p>}
          </div>
          <NotificationPanel notifications={data.notifications} />
        </div>

        <div className="panel orders-panel">
          <h3>My orders</h3>
          {data.orders?.length ? data.orders.map((order) => (
            <div key={order._id} className="table-row compact-row">
              <div>
                <strong>{order.auctionId?.title}</strong>
                <small>{order.deliveryStatus}</small>
              </div>
              <div>
                <strong>{formatCurrency(order.price)}</strong>
                <small>{order.paymentStatus}</small>
              </div>
            </div>
          )) : <p className="muted">Orders will appear here after payment.</p>}
        </div>
      </section>
    </main>
  );
};

export default BuyerDashboardPage;
