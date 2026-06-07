const sellers = [
  { name: "WatchKing", initials: "WK", rating: 4.9, items: 142 },
  { name: "TechSeller", initials: "TS", rating: 4.8, items: 89 },
  { name: "LuxuryBags", initials: "LB", rating: 4.9, items: 203 },
  { name: "ClassicAutos", initials: "CA", rating: 4.7, items: 67 }
];

const TopSellers = () => (
  <section className="info-section">
    <div className="section-heading section-heading--stacked section-heading--center">
      <h2>Top Sellers</h2>
      <p>Trusted sellers with strong ratings and active inventory</p>
    </div>
    <div className="info-grid info-grid--four">
      {sellers.map((seller) => (
        <article key={seller.name} className="seller-card">
          <div className="seller-card__avatar">{seller.initials}</div>
          <div className="seller-card__header">
            <h3>{seller.name}</h3>
          </div>
          <p>Star rating {seller.rating}</p>
          <strong>{seller.items} items</strong>
        </article>
      ))}
    </div>
  </section>
);

export default TopSellers;

