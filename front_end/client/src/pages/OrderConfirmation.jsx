import { useSearchParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { downloadOrderReceipt } from "../services/api";

// Shown after checkout completes for ALL restaurants in the cart (a
// customer may have just paid several different restaurants directly,
// one after another - see pages/Cart.jsx). Each order gets its own
// receipt since each was a separate payment to a separate restaurant.
export default function OrderConfirmation() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [downloadingId, setDownloadingId] = useState(null);

  const orderIds = (searchParams.get("orderIds") || "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const handleDownload = async (orderId) => {
    setDownloadingId(orderId);
    try {
      await downloadOrderReceipt(orderId);
    } catch (err) {
      console.error(err);
    } finally {
      setDownloadingId(null);
    }
  };

  if (orderIds.length === 0) {
    return (
      <div className="card-soft text-center" style={{ maxWidth: 480, margin: "60px auto", padding: 40 }}>
        <h4 className="mb-2">{t("orderConfirmation.noOrderTitle")}</h4>
        <p className="text-muted mb-4">{t("orderConfirmation.noOrderText")}</p>
        <button className="btn btn-pepper btn-ripple" onClick={() => navigate("/restaurants")}>
          {t("cart.browseRestaurants")}
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 560, margin: "40px auto" }} className="fade-in">
      <div className="text-center mb-4">
        <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--cassava-soft)", color: "var(--cassava)", width: 64, height: 64 }}>
          <i className="bi bi-check-circle-fill" style={{ fontSize: 28 }} aria-hidden="true"></i>
        </div>
        <h1 className="page-title mt-3 mb-1">
          {orderIds.length === 1 ? t("orderConfirmation.onePayment") : t("orderConfirmation.manyPayments", { count: orderIds.length })}
        </h1>
        <p className="text-muted">
          {orderIds.length === 1
            ? t("orderConfirmation.onePaymentText")
            : t("orderConfirmation.manyPaymentsText")}
        </p>
      </div>

      <div className="card-soft">
        {orderIds.map((orderId) => (
          <div
            key={orderId}
            className="d-flex justify-content-between align-items-center py-3"
            style={{ borderBottom: "1px solid var(--line)" }}
          >
            <span style={{ fontWeight: 600 }}>{t("ordersPage.orderNumber", { id: orderId })}</span>
            <button
              className="btn btn-pepper btn-ripple btn-sm"
              disabled={downloadingId === orderId}
              onClick={() => handleDownload(orderId)}
            >
              <i className="bi bi-download me-2" aria-hidden="true"></i>
              {downloadingId === orderId ? t("ordersPage.preparingReceipt") : t("ordersPage.downloadReceipt")}
            </button>
          </div>
        ))}
      </div>

      <div className="d-flex gap-2 justify-content-center mt-4">
        <button className="btn btn-outline-soft" onClick={() => navigate("/dashboard/orders")}>
          {t("restaurantDetail.viewOrdersReceipt")}
        </button>
        <button className="btn btn-pepper btn-ripple" onClick={() => navigate("/restaurants")}>
          {t("orderConfirmation.keepBrowsing")}
        </button>
      </div>
    </div>
  );
}
