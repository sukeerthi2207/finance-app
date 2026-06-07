import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await login(form);
      navigate(location.state?.from?.pathname || "/dashboard/buyer", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to log in");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page page--auth">
      <section className="content-card auth-card">
        <h1>Login</h1>
        <p>Access your AuctionHub account to manage bids, notifications, and orders.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>
            <span>Email</span>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" placeholder="Enter password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" className="hero-button" disabled={submitting}>{submitting ? "Logging in..." : "Login"}</button>
        </form>
        <p className="muted">Need an account? <Link to="/register">Register</Link></p>
      </section>
    </main>
  );
};

export default LoginPage;
