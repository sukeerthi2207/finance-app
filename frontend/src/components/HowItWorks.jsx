const steps = [
  {
    id: 1,
    icon: "+",
    title: "Register an Account",
    description: "Create your free account in seconds. No credit card required to get started."
  },
  {
    id: 2,
    icon: "G",
    title: "Place Your Bid",
    description: "Browse thousands of items and place your bid. Get instant notifications when outbid."
  },
  {
    id: 3,
    icon: "T",
    title: "Win & Pay",
    description: "If you win, securely pay via Stripe or Razorpay and get your item delivered."
  }
];

const HowItWorks = () => (
  <section className="how" id="howSection">
    <div className="container">
      <div className="how-head">
        <h2 className="section-title">How It Works</h2>
        <p className="section-sub">Start bidding in 3 simple steps</p>
      </div>
      <div className="how-grid">
        {steps.map((step) => (
          <div key={step.id} className="how-card">
            <div className="how-icon">{step.icon}</div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
          </div>
        ))}
      </div>
    </div>
  </section>
);

export default HowItWorks;

