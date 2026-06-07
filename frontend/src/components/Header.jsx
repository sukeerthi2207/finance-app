import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const Header = ({ searchQuery, setSearchQuery }) => {
  const { user, logout } = useAuth();

  return (
    <header className="site-header">
      <Link to="/" className="brand">
        <span className="brand__icon" aria-hidden="true">
          <span></span>
          <span></span>
        </span>
        <span className="brand__text">AuctionHub</span>
      </Link>

      <nav className="site-nav">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/live-auctions">Live Auctions</NavLink>
        <NavLink to="/sell-item">Sell Item</NavLink>
      </nav>

      <div className="site-search">
        <input
          type="search"
          placeholder="Search auctions..."
          aria-label="Search auctions"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
      </div>

      <div className="site-actions">
        {user ? (
          <>
            <Link to="/dashboard/buyer" className="nav-action nav-action--plain">Buyer</Link>
            <Link to="/dashboard/seller" className="nav-action nav-action--plain">Seller</Link>
            <button type="button" className="nav-action nav-action--pill nav-button" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="nav-action nav-action--plain">Login</Link>
            <Link to="/register" className="nav-action nav-action--pill">Register</Link>
          </>
        )}
      </div>
    </header>
  );
};

export default Header;
