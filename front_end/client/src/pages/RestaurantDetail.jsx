import { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { getRestaurantById, getMenus, getReviews, getGalleryImages, getImageUrl, IMAGE_PLACEHOLDER } from "../services/api";
import { useCart } from "../context/CartContext";

import MenuCard from "../components/MenuCard";
import AddReview from "../components/AddReview";
import ReviewList from "../components/ReviewList";

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const cart = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const [restaurant, setRestaurant] = useState(null);
  const [menus, setMenus] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [addedMessage, setAddedMessage] = useState(null);
  const [paymentNotice, setPaymentNotice] = useState(null);

  const fetchReviews = useCallback(() => {
    getReviews(id)
      .then((res) => setReviews(res?.data || res || []))
      .catch(console.log);
  }, [id]);

  useEffect(() => {
    getRestaurantById(id).then((res) => setRestaurant(res?.data || res)).catch(console.log);
    getMenus(id).then((res) => setMenus(res?.data || res || [])).catch(console.log);
    getGalleryImages(id).then((res) => setGallery(res?.data || res || [])).catch(() => setGallery([]));
    fetchReviews();
  }, [id, fetchReviews]);

  // The customer lands back here with ?order=success or ?order=cancelled
  // after checkout (see paymentController.createOrderCheckout) - show
  // the customer real feedback instead of silently landing on the menu.
  useEffect(() => {
    const orderStatus = searchParams.get("order");

    if (orderStatus === "success") {
      setPaymentNotice({
        type: "success",
        text: t("restaurantDetail.paymentSuccess"),
      });
    } else if (orderStatus === "cancelled") {
      setPaymentNotice({
        type: "error",
        text: t("restaurantDetail.paymentCancelled"),
      });
    }

    if (orderStatus) {
      searchParams.delete("order");
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddToOrder = (menu, quantity) => {
    if (!restaurant) return;
    cart.addItem(Number(id), restaurant.name, menu, quantity);
    setAddedMessage(t("restaurantDetail.addedToCart", { name: menu.name }));
    setTimeout(() => setAddedMessage(null), 2000);
  };

  if (!restaurant) {
    return (
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div className="skeleton" style={{ height: 320, borderRadius: "var(--radius-lg)", marginBottom: 24 }} />
        <div className="skeleton skeleton-title" style={{ width: 220 }} />
        <div className="row mt-3">
          {[0, 1, 2].map((i) => (
            <div className="col-md-4 mb-3" key={i}>
              <div className="skeleton" style={{ height: 200, borderRadius: "var(--radius-md)" }} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const isThisRestaurantsCart = cart.restaurantId === Number(id) && cart.items.length > 0;
  const isOpen = restaurant.status ? restaurant.status !== "closed" : true;

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      {/* RESTAURANT HEADER */}
      <div className="card-soft mb-4 fade-in" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ position: "relative" }}>
          <img
            src={getImageUrl(restaurant.image)}
            alt={restaurant.name}
            style={{ width: "100%", height: "320px", objectFit: "cover" }}
            onError={(e) => { e.target.onerror = null; e.target.src = IMAGE_PLACEHOLDER; }}
          />
          <span
            className={`badge-soft ${isOpen ? "badge-soft--open" : "badge-soft--closed"}`}
            style={{ position: "absolute", top: 16, left: 16, background: "#181515" }}
          >
            <i className={`bi ${isOpen ? "bi-check-circle-fill" : "bi-x-circle-fill"}`} aria-hidden="true"></i>
            {isOpen ? t("restaurantCard.openNow") : t("restaurantCard.closed")}
          </span>
        </div>

        <div style={{ padding: 24 }}>
          <div className="d-flex justify-content-between align-items-start flex-wrap gap-2">
            <h1 className="page-title mb-1" style={{ fontSize: 28 }}>{restaurant.name}</h1>
            <span className="d-flex align-items-center gap-1" style={{ color: "var(--palmwine-dark)", fontFamily: "var(--font-mono)", fontSize: 15, fontWeight: 700 }}>
              <i className="bi bi-star-fill" aria-hidden="true"></i>
              {restaurant.average_rating || "—"}
            </span>
          </div>

          <p className="text-muted mb-3">{restaurant.description}</p>

          <div className="d-flex gap-4 flex-wrap" style={{ fontSize: 14 }}>
            <span><i className="bi bi-geo-alt me-1" aria-hidden="true"></i>{restaurant.address}</span>
            {restaurant.phone && (
              <a href={`tel:${restaurant.phone}`} style={{ color: "var(--pepper-dark)", fontWeight: 600, textDecoration: "none" }}>
                <i className="bi bi-telephone me-1" aria-hidden="true"></i>{restaurant.phone}
              </a>
            )}
          </div>
        </div>
      </div>

      {gallery.length > 0 && (
        <div className="card-soft mb-4 fade-in">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <h3 style={{ margin: 0, fontSize: 18 }}>{t("restaurantDetail.gallery")}</h3>
            <small className="text-muted">{t("restaurantDetail.galleryCount", { count: gallery.length })}</small>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 10 }}>
            {gallery.map((img) => (
              <a key={img.id} href={getImageUrl(img.image)} target="_blank" rel="noreferrer">
                <img
                  src={getImageUrl(img.image)}
                  alt={t("restaurantDetail.galleryImageAlt")}
                  style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                />
              </a>
            ))}
          </div>
        </div>
      )}

      {paymentNotice && (
        <div
          className="mb-4 d-flex justify-content-between align-items-center flex-wrap gap-3 fade-in"
          style={{
            background: paymentNotice.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
            color: paymentNotice.type === "success" ? "var(--cassava)" : "var(--danger)",
            padding: "16px 20px",
            borderRadius: "var(--radius-md)",
            fontSize: 14,
          }}
        >
          <span className="d-flex align-items-center">
            <i className={`bi ${paymentNotice.type === "success" ? "bi-check-circle" : "bi-x-circle"} me-2 fs-5`} aria-hidden="true"></i>
            {paymentNotice.text}
          </span>
          {paymentNotice.type === "success" && (
            <button
              className="btn btn-pepper btn-ripple btn-sm"
              onClick={() => navigate("/dashboard/orders")}
            >
              <i className="bi bi-receipt me-2" aria-hidden="true"></i>{t("restaurantDetail.viewOrdersReceipt")}
            </button>
          )}
        </div>
      )}

      {/* MENU */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 className="page-title" style={{ fontSize: 20, margin: 0 }}>{t("restaurantDetail.menu")}</h2>

        {isThisRestaurantsCart && (
          <button className="btn btn-pepper btn-ripple" onClick={() => navigate("/cart")}>
            <i className="bi bi-cart3 me-2" aria-hidden="true"></i>
            {t("restaurantDetail.viewCart", { count: cart.itemCount, total: cart.total })}
          </button>
        )}
      </div>

      {addedMessage && (
        <div className="mb-3 d-flex align-items-center gap-2 fade-in" style={{ color: "var(--cassava)", fontSize: 14, fontWeight: 600 }}>
          <i className="bi bi-check-circle-fill" aria-hidden="true"></i>{addedMessage}
        </div>
      )}

      {Array.isArray(menus) && menus.length > 0 ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))", gap: 16 }}>
          {menus.map((menu) => (
            <MenuCard key={menu.id} menu={menu} onAddToOrder={handleAddToOrder} />
          ))}
        </div>
      ) : (
        <p className="text-muted">{t("restaurantDetail.noMenu")}</p>
      )}

      {/* REVIEWS */}
      <div style={{ marginTop: 50 }}>
        <h2 className="page-title" style={{ fontSize: 20 }}>{t("restaurantDetail.reviews")}</h2>

        <div className="card-soft mb-4">
          <AddReview restaurantId={id} onReviewAdded={fetchReviews} />
        </div>

        <ReviewList reviews={reviews} />
      </div>
    </div>
  );
}
