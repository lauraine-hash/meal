import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getRestaurants } from "../services/api";
import RestaurantCard from "../components/RestaurantCard";
import { haversineKm } from "../utils/geo";

export default function Restaurant() {
  const { t } = useTranslation();
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    getRestaurants()
      .then((res) => {
        setRestaurants(Array.isArray(res) ? res : res.data || []);
      })
      .catch(console.log)
      .finally(() => setLoading(false));
  }, []);

  // Optional: if the browser already has/grants location access, show
  // real distance-to-restaurant using the coordinates already stored
  // on each restaurant. Silently does nothing if permission is denied.
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => {},
      { timeout: 5000 }
    );
  }, []);

  const filtered = restaurants.filter((r) =>
    r.name?.toLowerCase().includes(search.toLowerCase())
  );

  const renderSkeletonCard = (i) => (
    <div className="col-md-4 mb-4" key={`skeleton-${i}`}>
      <div className="card-soft h-100" style={{ padding: 0, overflow: "hidden" }}>
        <div className="skeleton skeleton-img" style={{ aspectRatio: "unset", height: 170 }} />
        <div style={{ padding: 16 }}>
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-text" />
          <div className="skeleton" style={{ height: 38, borderRadius: 999, marginTop: 10 }} />
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end mb-4 flex-wrap gap-3">
        <div>
          <span className="eyebrow mb-2 d-block">{t("restaurantsPage.eyebrow")}</span>
          <h1 className="page-title mb-1">{t("restaurantsPage.title")}</h1>
          <p className="text-muted mb-0">
            {loading ? t("common.loading") : t("restaurantsPage.count", { count: restaurants.length })}
          </p>
        </div>

        <div className="search-bar" style={{ maxWidth: 280, width: "100%" }}>
          <i className="bi bi-search search-bar__icon" aria-hidden="true"></i>
          <input
            type="text"  
            className="form-control"
            placeholder={t("restaurantsPage.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t("restaurantsPage.searchLabel")}
          />
        </div>
      </div>

      {loading ? (
        <div className="row">{[0, 1, 2, 3, 4, 5].map(renderSkeletonCard)}</div>
      ) : filtered.length === 0 ? (
        <p className="text-muted">{t("restaurantsPage.noMatch")}</p>
      ) : (
        <div className="row">
          {filtered.map((r, i) => {
            const distanceKm = userLocation
              ? haversineKm(userLocation.lat, userLocation.lng, r.latitude, r.longitude)
              : null;

            return (
              <div key={r.id} className={`col-md-4 mb-4 slide-up slide-up-${(i % 4) + 1}`}>
                <RestaurantCard restaurant={r} distanceKm={distanceKm} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
