import { useNavigate } from "react-router-dom";

export default function RestaurantCard({ restaurant }) {
  const navigate = useNavigate();

  return (
    <div
      onClick={() => navigate(`/restaurant/${restaurant.id}`)}
      style={{
        border: "1px solid #ddd",
        padding: 10,
        borderRadius: 10,
        cursor: "pointer",
      }}
    >
      <img
        src={`http://localhost:5000${restaurant.image}`}
        alt={restaurant.name}
        style={{
          width: "100%",
          height: 150,
          objectFit: "cover",
        }}
        onError={(e) => {
          e.target.src =
            "https://via.placeholder.com/300x150?text=Restaurant";
        }}
      />

      <h3>{restaurant.name}</h3>
      <p>{restaurant.description}</p>
      <small>⭐ {restaurant.average_rating}</small>
    </div>
  );
}