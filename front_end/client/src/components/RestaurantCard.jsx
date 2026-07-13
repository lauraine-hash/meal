import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getImageUrl, IMAGE_PLACEHOLDER } from "../services/api";

export default function RestaurantCard({ restaurant, distanceKm }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isOpen = restaurant.status ? restaurant.status !== "closed" : true;

  return (
    <div
      onClick={() => navigate(`/restaurant/${restaurant.id}`)}
      className="card-soft card-hover h-100"
      style={{ cursor: "pointer", padding: 0, overflow: "hidden" }}
    >
      <div style={{ position: "relative" }}>
        <img
          src={getImageUrl(restaurant.image)}
          alt={restaurant.name}
          style={{ width: "100%", height: 170, objectFit: "cover" }}
          onError={(e) => { e.target.onerror = null; e.target.src = IMAGE_PLACEHOLDER; }}
        />
        <span className={`badge-soft ${isOpen ? "badge-soft--open" : "badge-soft--closed"}`} style={{ position: "absolute", top: 12, left: 12, background: "#fff" }}>
          <i className={`bi ${isOpen ? "bi-check-circle-fill" : "bi-x-circle-fill"}`} aria-hidden="true"></i>
          {isOpen ? t("restaurantCard.open") : t("restaurantCard.closed")}
        </span>
      </div>

      <div style={{ padding: 16 }}>
        <div className="d-flex justify-content-between align-items-start mb-1 gap-2">
          <h5 className="mb-0" style={{ fontSize: 17 }}>{restaurant.name}</h5>
          <span className="d-flex align-items-center gap-1" style={{ color: "var(--palmwine-dark)", fontSize: 13.5, fontWeight: 700, whiteSpace: "nowrap" }}>
            <i className="bi bi-star-fill" aria-hidden="true"></i>
            {restaurant.average_rating || "—"}
          </span>
        </div>

        <p className="text-muted mb-2" style={{ fontSize: 13.5, minHeight: 20 }}>
          {restaurant.description}
        </p>

        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          {restaurant.address && (
            <span className="d-flex align-items-center gap-1" style={{ fontSize: 12.5, color: "var(--muted)" }}>
              <i className="bi bi-geo-alt" aria-hidden="true"></i>
              {restaurant.address}
            </span>
          )}
          {distanceKm != null && (
            <span className="badge-soft badge-soft--neutral">
              <i className="bi bi-signpost-2" aria-hidden="true"></i>
              {distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`}
            </span>
          )}
        </div>

        <button
          className="btn btn-outline-soft btn-ripple w-100"
          onClick={(e) => { e.stopPropagation(); navigate(`/restaurant/${restaurant.id}`); }}
        >
          {t("restaurantCard.viewMenu")}
        </button>
      </div>
    </div>
  );
}
