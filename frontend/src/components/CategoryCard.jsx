import { Link } from "react-router-dom";

const CategoryCard = ({ category }) => (
  <Link to={`/category/${category.id}`} className="category-card">
    <img
      src={category.image}
      alt={category.name}
      className="w-full h-full object-cover rounded-lg category-card__image"
    />
    <div className="category-card__overlay">
      <strong>{category.name}</strong>
      <span>{category.count} auctions</span>
    </div>
  </Link>
);

export default CategoryCard;
