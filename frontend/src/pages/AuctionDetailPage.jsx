import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client";
import { sampleAuctions } from "../data/auctionContent";
import { useAuth } from "../hooks/useAuth";
import { useSocket } from "../hooks/useSocket";
import { formatCurrency, formatTimeLeft, resolveImage } from "../utils";

const createSampleBidHistory = (auction) => {
  const totalBids = Number(auction.bidCount ?? auction.bids ?? 0);

  if (!totalBids) {
    return [];
  }

  const visibleBidCount = Math.min(totalBids, 3);
  const step = Math.max(auction.minimumBidIncrement || 25, 25);
  const baseAmount = Math.max(auction.currentBid - step * (visibleBidCount - 1), 1);

  return Array.from({ length: visibleBidCount }, (_, index) => {
    const bidderIndex = totalBids - visibleBidCount + index + 1;

    return {
      _id: `sample-bid-${auction.id}-${index}`,
      bidder: {
        name: `User${bidderIndex}`
      },
      amount: index === visibleBidCount - 1 ? auction.currentBid : baseAmount + step * index,
      createdAt: new Date(Date.now() - (visibleBidCount - index) * 600000).toISOString()
    };
  }).reverse();
};

const normalizeSampleAuction = (auction) => {
  if (!auction) {
    return null;
  }

  const bidCount = Number(auction.bidCount ?? auction.bids ?? 0);
  const minimumBidIncrement = Number(auction.minimumBidIncrement || 25);

  return {
    ...auction,
    _id: auction._id || null,
    images: auction.images?.length ? auction.images : [auction.image],
    bidCount,
    minimumBidIncrement,
    minimumNextBid: Number(auction.currentBid) + minimumBidIncrement,
    status: auction.status || "ACTIVE",
    seller: auction.seller || { name: "AuctionHub Seller" },
    shippingInfo: auction.shippingInfo || "Free tracked shipping",
    location: auction.location || "Worldwide",
    condition: auction.condition || "Excellent"
  };
};

const AuctionDetailPage = () => {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const socket = useSocket(user?._id || user?.id);
  const sampleAuction = useMemo(
    () => sampleAuctions.find((auction) => auction.id.toString() === id),
    [id]
  );
  const initialAuction = useMemo(() => normalizeSampleAuction(sampleAuction), [sampleAuction]);
  const [auction, setAuction] = useState(initialAuction);
  const [bids, setBids] = useState(() => (initialAuction ? createSampleBidHistory(initialAuction) : []));
  const [bidAmount, setBidAmount] = useState(initialAuction ? String(initialAuction.minimumNextBid) : "");
  const [timeRemaining, setTimeRemaining] = useState(initialAuction ? formatTimeLeft(initialAuction.endTime) : "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [paymentLink, setPaymentLink] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [remoteChecked, setRemoteChecked] = useState(false);

  useEffect(() => {
    if (!initialAuction) {
      setAuction(null);
      setBids([]);
      setBidAmount("");
      setTimeRemaining("");
      return;
    }

    setAuction(initialAuction);
    setBids(createSampleBidHistory(initialAuction));
    setBidAmount(String(initialAuction.minimumNextBid));
    setTimeRemaining(formatTimeLeft(initialAuction.endTime));
    setError("");
  }, [initialAuction]);

  const loadAuction = useCallback(async () => {
    try {
      const { data } = await api.get(`/auctions/${id}`);
      setAuction(data.auction);
      setBids(data.bids);
      setBidAmount(String(data.auction.minimumNextBid || ""));
      setPaymentLink(data.auction.paymentLink || "");
      setTimeRemaining(formatTimeLeft(data.auction.endTime));
      setError("");
    } catch (requestError) {
      if (!sampleAuction) {
        setError(requestError.response?.data?.message || "Auction not found");
      }
    } finally {
      setRemoteChecked(true);
    }
  }, [id, sampleAuction]);

  useEffect(() => {
    loadAuction().catch(() => {});
  }, [loadAuction]);

  useEffect(() => {
    if (!socket || !auction?._id) {
      return undefined;
    }

    socket.emit("joinAuction", auction._id);

    const handleBidUpdated = ({ auction: nextAuction, bid, message }) => {
      if (nextAuction?._id !== auction._id) {
        return;
      }

      setAuction(nextAuction);
      setBids((current) => [bid, ...current.filter((entry) => entry._id !== bid._id)]);
      setBidAmount(String(nextAuction.minimumNextBid || ""));
      setTimeRemaining(formatTimeLeft(nextAuction.endTime));
      setSuccess(message || "Bid updated in real time.");
      refreshUser();
    };

    const handleAuctionEnded = ({ auction: nextAuction, auctionId }) => {
      if (auctionId === auction._id && nextAuction) {
        setAuction(nextAuction);
        setTimeRemaining(formatTimeLeft(nextAuction.endTime));
        setSuccess("Auction ended. Winner has been determined.");
      }
    };

    const handlePaymentUpdated = ({ auctionId, status }) => {
      if (auctionId === auction._id) {
        setAuction((current) => (current ? { ...current, status, paymentStatus: status } : current));
      }
    };

    socket.on("bidUpdated", handleBidUpdated);
    socket.on("auctionEnded", handleAuctionEnded);
    socket.on("paymentUpdated", handlePaymentUpdated);

    return () => {
      socket.off("bidUpdated", handleBidUpdated);
      socket.off("auctionEnded", handleAuctionEnded);
      socket.off("paymentUpdated", handlePaymentUpdated);
    };
  }, [auction?._id, refreshUser, socket]);

  const isWinner = useMemo(() => {
    const winnerId = auction?.winner?._id || auction?.winnerId?._id || auction?.winnerId;
    return Boolean(user && winnerId && winnerId.toString() === (user._id || user.id)?.toString());
  }, [auction, user]);

  const galleryImages = auction?.images?.length ? auction.images : auction?.image ? [auction.image] : [];

  useEffect(() => {
    if (!auction?.endTime) {
      return undefined;
    }

    setTimeRemaining(formatTimeLeft(auction.endTime));

    const interval = setInterval(() => {
      setTimeRemaining(formatTimeLeft(auction.endTime));
      setAuction((current) => {
        if (!current) {
          return current;
        }

        if (new Date(current.endTime).getTime() <= Date.now() && current.status === "ACTIVE") {
          return { ...current, status: "ENDED" };
        }

        return current;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [auction?.endTime]);

  const handlePlaceBid = async (event) => {
    if (event) {
      event.preventDefault();
    }

    if (!auction) {
      return;
    }

    const numericBid = Number(bidAmount);

    if (!numericBid) {
      setError("Please enter a bid amount");
      return;
    }

    if (numericBid <= Number(auction.currentBid)) {
      setError("Bid must be higher than current bid");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    if (auction._id && user) {
      try {
        const { data } = await api.post("/bids/place", {
          auctionId: auction._id,
          bidAmount: numericBid
        });
        setAuction(data.auction);
        setBids((current) => [data.bid, ...current.filter((entry) => entry._id !== data.bid._id)]);
        setBidAmount(String(data.auction.minimumNextBid || ""));
        setTimeRemaining(formatTimeLeft(data.auction.endTime));
        setSuccess(data.message || "Bid placed successfully!");
        refreshUser();
      } catch (requestError) {
        setError(requestError.response?.data?.message || "Unable to place bid");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const nextBidCount = Number(auction.bidCount ?? auction.bids ?? 0) + 1;
    const nextAuction = {
      ...auction,
      currentBid: numericBid,
      bids: nextBidCount,
      bidCount: nextBidCount,
      minimumNextBid: numericBid + Number(auction.minimumBidIncrement || 25)
    };
    const nextBid = {
      _id: `local-bid-${Date.now()}`,
      bidder: { name: user?.name || "You" },
      amount: numericBid,
      createdAt: new Date().toISOString()
    };

    setAuction(nextAuction);
    setBids((current) => [nextBid, ...current]);
    setBidAmount(String(nextAuction.minimumNextBid));
    setSuccess("Bid placed successfully!");
    setSubmitting(false);
  };

  const createPayment = async () => {
    if (!auction?._id) {
      return;
    }

    setPaying(true);
    setError("");
    setSuccess("");

    try {
      const { data } = await api.post("/payment/create-order", { auctionId: auction._id });
      setPaymentLink(data.paymentLink);
      setAuction(data.auction);
      setSuccess(data.provider === "STRIPE" ? "Payment link created. Complete checkout to finish your order." : "Payment link created. Open it and then confirm payment.");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create payment order");
    } finally {
      setPaying(false);
    }
  };

  const confirmPayment = async () => {
    if (!auction?._id) {
      return;
    }

    setPaying(true);
    setError("");
    setSuccess("");

    try {
      const { data } = await api.post("/payment/confirm", {
        auctionId: auction._id,
        paymentReference: auction.paymentReference
      });
      setAuction(data.auction);
      setSuccess(data.message || "Payment confirmed successfully.");
      refreshUser();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to confirm payment");
    } finally {
      setPaying(false);
    }
  };

  if (!auction && !remoteChecked) {
    return <main className="page-shell"><div className="panel">Loading auction...</div></main>;
  }

  if (!auction) {
    return (
      <main className="page-shell">
        <div className="panel">
          <h2>Auction not found</h2>
          <p className="muted">This listing could not be loaded.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page-shell detail-page">
      <section className="detail-layout">
        <div className="detail-gallery panel">
          <img src={resolveImage(galleryImages[0])} alt={auction.title} className="detail-gallery__hero" />
          <div className="detail-gallery__thumbs">
            {galleryImages.map((image) => (
              <img key={image} src={resolveImage(image)} alt={auction.title} />
            ))}
          </div>
        </div>

        <div className="detail-summary panel">
          <span className="pill">{auction.category}</span>
          <h1>{auction.title}</h1>
          <p>{auction.description}</p>
          <div className="stat-grid">
            <div>
              <small>Current Bid</small>
              <strong>{formatCurrency(auction.currentBid)}</strong>
            </div>
            <div>
              <small>Number of Bids</small>
              <strong>{auction.bidCount ?? auction.bids ?? 0} bids</strong>
            </div>
            <div>
              <small>Time Remaining</small>
              <strong>{timeRemaining}</strong>
            </div>
            <div>
              <small>Next Minimum Bid</small>
              <strong>{formatCurrency(auction.minimumNextBid)}</strong>
            </div>
          </div>

          <div className="detail-meta">
            <span>Seller: {auction.seller?.name}</span>
            <span>Condition: {auction.condition}</span>
            <span>Shipping: {auction.shippingInfo}</span>
            <span>Location: {auction.location}</span>
          </div>

          <form className="bid-form" onSubmit={handlePlaceBid}>
            <input
              type="number"
              placeholder="Enter your bid amount"
              value={bidAmount}
              onChange={(event) => setBidAmount(event.target.value)}
              min={auction.minimumNextBid}
              step={auction.minimumBidIncrement || 1}
              disabled={auction.status !== "ACTIVE"}
            />
            <button
              type="submit"
              className="button"
              disabled={auction.status !== "ACTIVE" || submitting}
            >
              {submitting ? "Placing Bid..." : "Place Bid"}
            </button>
          </form>

          {success ? <p className="success-text">{success}</p> : null}
          {error ? <p className="error-text">{error}</p> : null}

          {auction.status !== "ACTIVE" ? (
            <div className="payment-box">
              <h3>{auction.status === "PAID" ? "Payment Completed" : "Auction Ended"}</h3>
              {auction.winner?.name ? (
                <>
                  <p>Winner: {auction.winner.name}</p>
                  <p>Winning Bid: {formatCurrency(auction.currentBid)}</p>
                </>
              ) : (
                <p>This auction has ended.</p>
              )}
              {isWinner && auction.status !== "PAID" ? (
                <div className="payment-actions">
                  <button type="button" className="button" onClick={createPayment} disabled={paying}>
                    {paying ? "Preparing Payment..." : "Pay Now"}
                  </button>
                  {paymentLink ? (
                    <>
                      <a href={paymentLink} className="hero-link" target="_blank" rel="noreferrer">Open payment link</a>
                      <button type="button" className="button button--secondary" onClick={confirmPayment} disabled={paying}>
                        Confirm Payment
                      </button>
                    </>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="section">
        <div className="section__header">
          <h2>Bid History</h2>
          <p>Latest bids appear instantly after you place them.</p>
        </div>
        <div className="bid-history panel">
          {bids.length ? bids.map((bid) => (
            <div key={bid._id} className="bid-row">
              <div>
                <strong>{bid.bidder?.name || "User"}</strong>
                <small>{new Date(bid.createdAt || bid.timestamp).toLocaleString()}</small>
              </div>
              <strong>{formatCurrency(bid.amount || bid.bidAmount)}</strong>
            </div>
          )) : <p className="muted">No bids yet. Be the first to bid.</p>}
        </div>
      </section>
    </main>
  );
};

export default AuctionDetailPage;
