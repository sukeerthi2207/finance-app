import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await register(form);
      navigate("/dashboard/buyer", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to register");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page page--auth">
      <section className="content-card auth-card">
        <h1>Register</h1>
        <p>Create an AuctionHub account and start bidding in seconds.</p>
        <form className="auth-form" onSubmit={submit}>
          <label>
            <span>Full Name</span>
            <input type="text" placeholder="John Doe" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            <span>Email</span>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            <span>Password</span>
            <input type="password" placeholder="Create password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} required minLength="6" />
          </label>
          {error ? <p className="error-text">{error}</p> : null}
          <button type="submit" className="hero-button" disabled={submitting}>{submitting ? "Creating account..." : "Register"}</button>
        </form>
        <p className="muted">Already have an account? <Link to="/login">Login</Link></p>
      </section>
    </main>
  );
};

export default RegisterPage;
