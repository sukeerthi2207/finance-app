import Stripe from "stripe";

let stripeClient;

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    return null;
  }

  if (!stripeClient) {
    stripeClient = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  return stripeClient;
};

export const createPaymentOrder = async ({ auction, order }) => {
  const stripe = getStripe();

  if (stripe) {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: process.env.STRIPE_SUCCESS_URL || `${process.env.CLIENT_URL || "http://localhost:5173"}/dashboard/buyer?payment=success`,
      cancel_url: process.env.STRIPE_CANCEL_URL || `${process.env.CLIENT_URL || "http://localhost:5173"}/dashboard/buyer?payment=cancelled`,
      customer_email: auction.winnerId?.email,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: (process.env.STRIPE_CURRENCY || "usd").toLowerCase(),
            unit_amount: Math.round(Number(auction.currentBid) * 100),
            product_data: {
              name: auction.title,
              description: `Winning payment for auction ${auction.title}`
            }
          }
        }
      ],
      metadata: {
        orderId: order._id.toString(),
        auctionId: auction._id.toString(),
        buyerId: order.buyerId.toString(),
        sellerId: order.sellerId.toString()
      }
    });

    return {
      provider: "STRIPE",
      paymentLink: session.url,
      paymentReference: session.id
    };
  }

  return {
    provider: "MOCK",
    paymentLink: `${process.env.CLIENT_URL || "http://localhost:5173"}/dashboard/buyer?mockPayment=${order._id}`,
    paymentReference: `mock_${order._id}`
  };
};

export const verifyPaymentReference = async (paymentReference) => {
  const stripe = getStripe();

  if (!paymentReference) {
    throw new Error("Payment reference is required");
  }

  if (!stripe || paymentReference.startsWith("mock_")) {
    return {
      paid: true,
      provider: "MOCK"
    };
  }

  const session = await stripe.checkout.sessions.retrieve(paymentReference);

  return {
    paid: session.payment_status === "paid",
    provider: "STRIPE"
  };
};
