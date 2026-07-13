import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useCart } from "../context/CartContext";
import { checkoutOrder } from "../services/api";
import MobileMoneyModal from "../components/MobileMoneyModal";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Yaounde, Cameroon - default center for the delivery pin-picker map
const DEFAULT_MAP_CENTER = { lat: 3.848, lng: 11.5021 };

// Lets the customer click anywhere on the map to drop/move the delivery pin
function LocationPicker({ position, onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  return position ? <Marker position={[position.lat, position.lng]} /> : null;
}

export default function Cart() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { restaurantId, restaurantName, items, total, removeItem, updateQuantity, clearCart } = useCart();
  const [error, setError] = useState(null);
  const [deliveryCoords, setDeliveryCoords] = useState(null);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [locating, setLocating] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setDeliveryCoords({ lat: position.coords.latitude, lng: position.coords.longitude });
        setLocating(false);
      },
      (err) => {
        console.error("Location error:", err);
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const handleOpenCheckout = () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    if (!deliveryCoords) {
      setError(t("cart.pinRequired"));
      return;
    }

    setError(null);
    setShowPaymentModal(true);
  };

  const handleStartCheckout = (phone) =>
    checkoutOrder({
      restaurantId,
      items: items.map((item) => ({ menuId: item.menu.id, quantity: item.quantity })),
      delivery: {
        lat: deliveryCoords.lat,
        lng: deliveryCoords.lng,
        address: deliveryAddress.trim() || null,
      },
      phone,
    });

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    clearCart();
    navigate(`/restaurant/${restaurantId}?order=success`);
  };

  if (items.length === 0) {
    return (
      <div className="card-soft text-center fade-in" style={{ maxWidth: 480, margin: "60px auto", padding: 48 }}>
        <div className="icon-badge mx-auto" style={{ background: "var(--pepper-soft)", width: 64, height: 64 }}>
          <i className="bi bi-cart-x" style={{ fontSize: 28, color: "var(--pepper-dark)" }} aria-hidden="true"></i>
        </div>
        <h4 className="mt-3 mb-2">{t("cart.emptyTitle")}</h4>
        <p className="text-muted mb-4">{t("cart.emptyText")}</p>
        <button className="btn btn-pepper btn-ripple" onClick={() => navigate("/restaurants")}>
          {t("cart.browseRestaurants")}
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }} className="fade-in">
      <span className="eyebrow mb-2 d-block">{t("cart.eyebrow")}</span>
      <h1 className="page-title mb-1">{t("cart.title")}</h1>
      <p className="text-muted mb-4">{t("cart.orderingFrom", { restaurantName })}</p>

      <div className="card-soft mb-4">
        {items.map((item) => (
          <div
            key={item.menu.id}
            className="d-flex justify-content-between align-items-center py-3 flex-wrap gap-2"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <div>
              <div style={{ fontWeight: 600 }}>{item.menu.name}</div>
              <div className="text-muted" style={{ fontSize: 13 }}>{t("cart.priceEach", { price: item.menu.price })}</div>
            </div>

            <div className="d-flex align-items-center gap-3">
              <input
                type="number"
                min="1"
                value={item.quantity}
                onChange={(e) => updateQuantity(item.menu.id, Number(e.target.value))}
                className="form-control form-control-sm"
                style={{ width: 64 }}
                aria-label={t("cart.quantityFor", { name: item.menu.name })}
              />
              <span style={{ fontFamily: "var(--font-mono)", minWidth: 80, textAlign: "right", fontWeight: 600 }}>
                {t("cart.itemTotal", { total: item.menu.price * item.quantity })}
              </span>
              <button
                type="button"
                className="site-navbar__icon-btn"
                style={{ width: 34, height: 34, fontSize: 15, color: "var(--danger)" }}
                onClick={() => removeItem(item.menu.id)}
                aria-label={t("cart.removeFromCart", { name: item.menu.name })}
                title={t("common.remove")}
              >
                <i className="bi bi-trash3" aria-hidden="true"></i>
              </button>
            </div>
          </div>
        ))}

        <div className="d-flex justify-content-between align-items-center pt-3">
          <strong style={{ fontFamily: "var(--font-mono)", fontSize: 18 }}>{t("cart.total", { total })}</strong>
          <button className="btn btn-outline-soft btn-sm" onClick={clearCart}>
            {t("cart.clearCart")}
          </button>
        </div>
      </div>

      <div className="card-soft mb-4">
        <div className="d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2">
          <h5 className="mb-0" style={{ fontSize: 15 }}>{t("cart.deliveryLocation")}</h5>
          <button
            type="button"
            className="btn btn-outline-soft btn-sm"
            onClick={handleUseCurrentLocation}
            disabled={locating}
          >
            <i className="bi bi-geo-alt me-1" aria-hidden="true"></i>
            {locating ? t("cart.locating") : t("cart.useCurrentLocation")}
          </button>
        </div>
        <p className="text-muted mb-2" style={{ fontSize: 12.5 }}>
          {t("cart.mapHint")}
        </p>

        <div style={{ borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--line)", marginBottom: 12 }}>
          <MapContainer
            center={[deliveryCoords?.lat ?? DEFAULT_MAP_CENTER.lat, deliveryCoords?.lng ?? DEFAULT_MAP_CENTER.lng]}
            zoom={deliveryCoords ? 15 : 12}
            style={{ height: "260px", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; OpenStreetMap contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <LocationPicker position={deliveryCoords} onPick={setDeliveryCoords} />
          </MapContainer>
        </div>

        {deliveryCoords && (
          <p className="text-muted mb-3" style={{ fontSize: 12, fontFamily: "var(--font-mono)" }}>
            <i className="bi bi-pin-map me-1" aria-hidden="true"></i>
            {deliveryCoords.lat.toFixed(6)}, {deliveryCoords.lng.toFixed(6)}
          </p>
        )}

        <label className="form-label">
          {t("cart.deliveryAddress")}
        </label>
        <input
          className="form-control"
          placeholder={t("cart.deliveryAddressPlaceholder")}
          value={deliveryAddress}
          onChange={(e) => setDeliveryAddress(e.target.value)}
        />
      </div>

      {error && (
        <div className="mb-3 d-flex align-items-center gap-2" style={{ background: "var(--danger-soft)", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14 }}>
          <i className="bi bi-exclamation-circle" aria-hidden="true"></i>
          {error}
        </div>
      )}

      <button className="btn btn-pepper btn-ripple w-100" style={{ padding: "13px 0", fontSize: 15 }} onClick={handleOpenCheckout}>
        <i className="bi bi-phone me-2" aria-hidden="true"></i>{t("cart.payButton", { total })}
      </button>

      <p className="text-muted text-center mt-3" style={{ fontSize: 12.5 }}>
        {t("cart.paymentHint")}
      </p>

      {showPaymentModal && (
        <MobileMoneyModal
          title={t("cart.paymentModalTitle")}
          amountLabel={t("cart.paymentAmountLabel", { total, restaurantName })}
          startCheckout={handleStartCheckout}
          onSuccess={handlePaymentSuccess}
          onClose={() => setShowPaymentModal(false)}
        />
      )}
    </div>
  );
}
