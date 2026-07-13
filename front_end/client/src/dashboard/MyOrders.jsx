import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import PotStatus from "../components/PotStatus";
import OrderTracker from "../components/OrderTracker";
import { getMyOrders, downloadOrderReceipt, reportOrderProblem, confirmOrderDelivery } from "../services/api";

const DISPUTE_WINDOW_HOURS = 2;

const MyOrders = () => {
  const { t } = useTranslation();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState(null);
  const [reportingId, setReportingId] = useState(null);
  const [reportReason, setReportReason] = useState("");
  const [reportNotice, setReportNotice] = useState(null);
  const [confirmingId, setConfirmingId] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyOrders();
        setOrders(res?.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleDownload = async (orderId) => {
    setError(null);
    setDownloadingId(orderId);
    try {
      await downloadOrderReceipt(orderId);
    } catch (err) {
      console.error(err);
      setError(t("ordersPage.downloadError"));
    } finally {
      setDownloadingId(null);
    }
  };

  // Mirrors the server's own dispute-window check (see orderModel.js /
  // payoutCron.js) purely so the button hides itself once it would be a
  // no-op - the server is still the one enforcing this, this is just UX.
  const canReport = (order) => {
    if (order.status !== "completed") return false;
    if (order.payout_status && order.payout_status !== "none" && order.payout_status !== "failed") return false;
    if (!order.completed_at) return true;

    const completedAt = new Date(order.completed_at);
    const windowCloses = new Date(completedAt.getTime() + DISPUTE_WINDOW_HOURS * 60 * 60 * 1000);
    return new Date() < windowCloses;
  };

  // The customer's half of order tracking: confirms this order actually
  // arrived. Only shown while status is "delivering" - see canConfirm().
  const handleConfirmDelivery = async (orderId) => {
    setError(null);
    setConfirmingId(orderId);
    try {
      await confirmOrderDelivery(orderId);
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: "completed", delivery_confirmed_by: "customer", completed_at: new Date().toISOString() }
            : o
        )
      );
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || t("ordersPage.confirmError"));
    } finally {
      setConfirmingId(null);
    }
  };

  const handleSubmitReport = async (orderId) => {
    if (!reportReason.trim()) return;

    try {
      const res = await reportOrderProblem(orderId, reportReason.trim());
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, payout_status: "disputed" } : o))
      );
      setReportingId(null);
      setReportReason("");
      setReportNotice({ type: "success", text: res?.message || t("ordersPage.reported") });
    } catch (err) {
      console.error(err);
      setReportNotice({
        type: "error",
        text: err?.response?.data?.message || t("ordersPage.reportError"),
      });
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container-fluid p-4">
          <h2 className="page-title mb-1">{t("ordersPage.title")}</h2>
          <p className="text-muted mb-4">{t("ordersPage.subtitle")}</p>

          {error && (
            <div className="mb-3" style={{ color: "var(--pepper-dark)", fontSize: 14 }}>
              {error}
            </div>
          )}

          {reportNotice && (
            <div
              className="mb-3"
              style={{
                padding: "10px 14px", borderRadius: "var(--radius-sm)", fontSize: 14,
                background: reportNotice.type === "success" ? "var(--cassava-soft)" : "var(--pepper-soft)",
                color: reportNotice.type === "success" ? "var(--cassava)" : "var(--pepper-dark)",
              }}
            >
              {reportNotice.text}
            </div>
          )}

          {loading ? (
            <div className="row">
              {[0, 1, 2, 3].map((i) => (
                <div className="col-md-6 mb-3" key={i}>
                  <div className="skeleton" style={{ height: 160, borderRadius: "var(--radius-md)" }} />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="card-soft text-center" style={{ padding: 40 }}>
              <i className="bi bi-receipt" style={{ fontSize: 32, color: "var(--muted)" }}></i>
              <h5 className="mt-3 mb-1">{t("ordersPage.emptyTitle")}</h5>
              <p className="text-muted mb-0">{t("ordersPage.emptyText")}</p>
            </div>
          ) : (
            <div className="row">
              {orders.map((order) => (
                <div key={order.id} className="col-md-6 mb-3">
                  <div className="card-soft card-hover h-100">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <div style={{ fontFamily: "var(--font-mono)", fontSize: 13, color: "var(--muted)" }}>
                          {t("ordersPage.orderNumber", { id: order.id })}
                        </div>
                        <h5 className="mb-0" style={{ fontSize: 16 }}>{order.restaurant_name}</h5>
                      </div>
                      <PotStatus status={order.status} />
                    </div>

                    <p className="text-muted mb-2" style={{ fontSize: 13 }}>
                      {new Date(order.created_at).toLocaleString()}
                    </p>

                    {order.estimated_delivery_minutes && ["accepted", "preparing", "delivering"].includes(order.status) && (
                      <p className="mb-2" style={{ fontSize: 13, color: "var(--palmwine-dark)", fontWeight: 600 }}>
                        <i className="bi bi-clock me-1"></i>
                        {t("ordersPage.estimatedDelivery", { minutes: order.estimated_delivery_minutes })}
                      </p>
                    )}

                    {order.delivery_address && (
                      <p className="mb-2" style={{ fontSize: 13 }}>
                        <i className="bi bi-geo-alt me-1" style={{ color: "var(--pepper-dark)" }}></i>
                        {order.delivery_address}
                      </p>
                    )}

                    <OrderTracker status={order.status} deliveryConfirmedBy={order.delivery_confirmed_by} />

                    {order.status === "delivering" && (
                      <button
                        className="btn btn-cassava btn-ripple w-100 mt-2"
                        style={{ padding: "8px 0", fontSize: 13.5 }}
                        disabled={confirmingId === order.id}
                        onClick={() => handleConfirmDelivery(order.id)}
                      >
                        <i className="bi bi-check-circle me-2"></i>
                        {confirmingId === order.id ? t("ordersPage.confirming") : t("ordersPage.confirmReceived")}
                      </button>
                    )}

                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <strong style={{ fontFamily: "var(--font-mono)", fontSize: 16 }}>
                        {order.total_amount} FCFA
                      </strong>
                      <button
                        className="btn btn-pepper btn-ripple"
                        style={{ padding: "6px 14px", fontSize: 13.5 }}
                        disabled={downloadingId === order.id}
                        onClick={() => handleDownload(order.id)}
                      >
                        <i className="bi bi-download me-2"></i>
                        {downloadingId === order.id ? t("ordersPage.preparingReceipt") : t("ordersPage.downloadReceipt")}
                      </button>
                    </div>

                    {order.payout_status === "disputed" && (
                      <p className="mt-2 mb-0" style={{ fontSize: 12.5, color: "var(--pepper-dark)" }}>
                        <i className="bi bi-flag me-1"></i>{t("ordersPage.problemReported")}
                      </p>
                    )}

                    {canReport(order) && (
                      reportingId === order.id ? (
                        <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
                          <textarea
                            className="form-control mb-2"
                            placeholder={t("ordersPage.reportPlaceholder")}
                            rows={2}
                            value={reportReason}
                            onChange={(e) => setReportReason(e.target.value)}
                            style={{ fontSize: 13.5 }}
                            autoFocus
                          />
                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-outline-soft"
                              style={{ fontSize: 13 }}
                              onClick={() => { setReportingId(null); setReportReason(""); }}
                            >
                              {t("common.cancel")}
                            </button>
                            <button
                              className="btn btn-pepper btn-ripple"
                              style={{ fontSize: 13 }}
                              disabled={!reportReason.trim()}
                              onClick={() => handleSubmitReport(order.id)}
                            >
                              {t("ordersPage.submitReport")}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          className="btn btn-outline-soft mt-2"
                          style={{ fontSize: 12.5, padding: "4px 10px" }}
                          onClick={() => { setReportingId(order.id); setReportReason(""); }}
                        >
                          <i className="bi bi-flag me-1"></i>{t("ordersPage.reportProblem")}
                        </button>
                      )
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyOrders;
