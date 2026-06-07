import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client";

const categories = ["Electronics", "Fashion", "Vehicles", "Collectibles", "Home & Garden", "Sports"];

const SellPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: categories[0],
    condition: "Used",
    startingPrice: 50,
    minimumBidIncrement: 5,
    endTime: "",
    shippingInfo: "Free tracked shipping",
    location: "United States",
    featured: false
  });
  const [images, setImages] = useState([]);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      Array.from(images).forEach((image) => payload.append("images", image));
      const { data } = await api.post("/auctions", payload);
      navigate(`/auction/${data._id}`);
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to create auction");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell">
      <section className="section section--narrow">
        <div className="section__header">
          <h1>Create a new auction</h1>
          <p>Upload polished imagery, set your pricing rules, and publish instantly.</p>
        </div>
        <form className="panel form-grid" onSubmit={submit}>
          <input type="text" placeholder="Listing title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
          <textarea placeholder="Describe the item, condition, and what buyers receive" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required rows="5" />
          <div className="form-row">
            <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
            <input type="text" placeholder="Condition" value={form.condition} onChange={(event) => setForm({ ...form, condition: event.target.value })} />
          </div>
          <div className="form-row">
            <input type="number" min="1" placeholder="Starting price" value={form.startingPrice} onChange={(event) => setForm({ ...form, startingPrice: event.target.value })} />
            <input type="number" min="1" placeholder="Minimum increment" value={form.minimumBidIncrement} onChange={(event) => setForm({ ...form, minimumBidIncrement: event.target.value })} />
          </div>
          <div className="form-row">
            <input type="datetime-local" value={form.endTime} onChange={(event) => setForm({ ...form, endTime: event.target.value })} required />
            <input type="text" placeholder="Location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} />
          </div>
          <input type="text" placeholder="Shipping details" value={form.shippingInfo} onChange={(event) => setForm({ ...form, shippingInfo: event.target.value })} />
          <label className="checkbox-row">
            <input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} />
            Mark as featured auction
          </label>
          <input type="file" multiple accept="image/*" onChange={(event) => setImages(event.target.files)} required />
          {error ? <p className="error-text">{error}</p> : null}
          <button className="button" type="submit" disabled={submitting}>{submitting ? "Publishing..." : "Publish auction"}</button>
        </form>
      </section>
    </main>
  );
};

export default SellPage;

