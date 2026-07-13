import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { useTranslation } from "react-i18next";

import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import RestaurantCard from "../components/RestaurantCard";
import { getRestaurants } from "../services/api";
import { haversineKm } from "../utils/geo";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Bafoussam, Cameroon - used if the user denies/blocks geolocation
const DEFAULT_LOCATION = { lat: 5.4737, lng: 10.4176 };

// Only treat restaurants within this radius as "nearby"
const NEARBY_RADIUS_KM = 25;

const NearbyRestaurants = () => {
  const { t } = useTranslation();
  const [restaurants, setRestaurants] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  const getUserLocation = () => {
    if (!navigator.geolocation) {
      console.error("Geolocation not supported by this browser");
      setUserLocation(DEFAULT_LOCATION);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.error("Location error:", error);
        setUserLocation(DEFAULT_LOCATION);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const loadRestaurants = async () => {
    try {
      const res = await getRestaurants();
      const data = res?.data || res || [];

      const validRestaurants = (Array.isArray(data) ? data : []).filter(
        (restaurant) =>
          restaurant.latitude &&
          restaurant.longitude &&
          !isNaN(parseFloat(restaurant.latitude)) &&
          !isNaN(parseFloat(restaurant.longitude))
      );

      setRestaurants(validRestaurants);
    } catch (error) {
      console.error("Error loading restaurants:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getUserLocation();
    loadRestaurants();
  }, []);

  // Distance to each restaurant, only kept if within NEARBY_RADIUS_KM,
  // sorted closest-first
  const nearbyRestaurants = userLocation
    ? restaurants
        .map((r) => ({
          ...r,
          distance: haversineKm(userLocation.lat, userLocation.lng, Number(r.latitude), Number(r.longitude)),
        }))
        .filter((r) => r.distance <= NEARBY_RADIUS_KM)
        .sort((a, b) => a.distance - b.distance)
    : [];

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container-fluid p-4 fade-in">
          <span className="eyebrow mb-2 d-block">{t("nearby.eyebrow")}</span>
          <h2 className="page-title mb-1">{t("nearby.title")}</h2>
          <p className="text-muted mb-4">
            {t("nearby.subtitle", { radius: NEARBY_RADIUS_KM })}
          </p>

          {loading ? (
            <div className="skeleton mb-4" style={{ height: 450, borderRadius: "var(--radius-md)" }} />
          ) : (
            <>
              {userLocation && (
                <div className="card-soft mb-4" style={{ padding: 0, overflow: "hidden" }}>
                  <MapContainer
                    center={[userLocation.lat, userLocation.lng]}
                    zoom={12}
                    style={{ height: "450px", width: "100%" }}
                  >
                    <TileLayer
                      attribution='&copy; OpenStreetMap contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />

                    <Marker position={[userLocation.lat, userLocation.lng]}>
                      <Popup>{t("nearby.youAreHere")}</Popup>
                    </Marker>

                    {nearbyRestaurants.map((r) => (
                      <Marker key={r.id} position={[Number(r.latitude), Number(r.longitude)]}>
                        <Popup>
                          <strong>{r.name}</strong>
                          <br />
                          {r.address}
                          <br />
                          {t("nearby.distanceAway", { distance: r.distance.toFixed(1) })}
                          <br />
                          <a
                            href={`/restaurant/${r.id}`}
                            className="btn btn-cassava btn-sm mt-2"
                            style={{ display: "inline-block", textDecoration: "none" }}
                          >
                            {t("nearby.viewMenu")}
                          </a>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>
              )}

              {nearbyRestaurants.length === 0 ? (
                <p className="text-muted">
                  {t("nearby.empty", { radius: NEARBY_RADIUS_KM })}
                </p>
              ) : (
                <div className="row">
                  {nearbyRestaurants.map((r, i) => (
                    <div key={r.id} className={`col-md-4 mb-3 slide-up slide-up-${(i % 4) + 1}`}>
                      <RestaurantCard restaurant={r} distanceKm={r.distance} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default NearbyRestaurants;
