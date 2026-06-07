import { Link } from "react-router-dom";

const socials = ["Facebook", "Twitter", "Instagram", "LinkedIn", "YouTube"];

const Footer = () => (
  <footer className="site-footer bg-slate-900 text-gray-300 py-14 pb-8">
    <div className="site-footer__inner max-w-6xl mx-auto px-6">
      <div className="footer-grid">
        <div className="footer-column footer-column--brand">
          <div className="footer-brand">
            <span className="brand__icon" aria-hidden="true">
              <span></span>
              <span></span>
            </span>
            <span className="brand__text">AuctionHub</span>
          </div>
          <p>The world's most trusted online auction platform. Buy and sell with confidence.</p>
          <div className="footer-socials">
            {socials.map((social) => (
              <a key={social} href="#" aria-label={social}>{social.slice(0, 1)}</a>
            ))}
          </div>
        </div>

        <div className="footer-column">
          <h3>Company</h3>
          <a href="#">About Us</a>
          <a href="#">Careers</a>
          <a href="#">Press</a>
          <a href="#">Blog</a>
        </div>

        <div className="footer-column">
          <h3>Support</h3>
          <a href="#">Help Center</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
          <a href="#">Contact Us</a>
        </div>

        <div className="footer-column">
          <h3>Quick Links</h3>
          <Link to="/live-auctions">Live Auctions</Link>
          <Link to="/sell-item">Sell an Item</Link>
          <a href="#">Categories</a>
          <a href="#">How It Works</a>
        </div>
      </div>

      <div className="site-footer__bottom">
        © 2024 AuctionHub. All rights reserved.
      </div>
    </div>
  </footer>
);

export default Footer;
