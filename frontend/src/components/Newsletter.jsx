const Newsletter = () => (
  <section className="newsletter-section">
    <div className="newsletter-card">
      <div className="newsletter-inner">
        <div className="section-heading section-heading--stacked section-heading--center newsletter-heading">
          <h2>Stay in the Loop</h2>
          <p>Get notified about new auctions, flash deals, and winning bid alerts.</p>
        </div>
        <form className="newsletter-form">
          <input type="email" placeholder="Enter your email address" aria-label="Email address" />
          <button type="submit" className="newsletter-button">Subscribe</button>
        </form>
      </div>
    </div>
  </section>
);

export default Newsletter;
