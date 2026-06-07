const SellItemPage = () => (
  <main className="page page--inner">
    <section className="content-card form-card">
      <div className="section-heading section-heading--stacked">
        <h1>Sell Item</h1>
        <p>Create a new auction listing with all the details buyers need.</p>
      </div>
      <form className="sell-form">
        <label>
          <span>Title</span>
          <input type="text" placeholder="Vintage Rolex Watch" />
        </label>
        <label>
          <span>Description</span>
          <textarea rows="5" placeholder="Describe your item, condition, and shipping details"></textarea>
        </label>
        <label>
          <span>Starting Price</span>
          <input type="number" placeholder="1200" />
        </label>
        <label>
          <span>Category</span>
          <select defaultValue="Electronics">
            <option>Electronics</option>
            <option>Antiques</option>
            <option>Art & Collectibles</option>
            <option>Vehicles</option>
            <option>Fashion</option>
            <option>Real Estate</option>
          </select>
        </label>
        <label>
          <span>Upload Image</span>
          <input type="file" />
        </label>
        <button type="submit" className="hero-button">List Item</button>
      </form>
    </section>
  </main>
);

export default SellItemPage;
