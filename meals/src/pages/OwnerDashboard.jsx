import { useEffect, useState, useCallback, useMemo } from "react";
import api, {
  getOwnerOrders,
  updateOrderStatus,
  getOwnerNotifications,
  markOwnerNotificationRead,
  getOwnerSubscriptionStatus,
  createOwnerCheckoutSession,
} from "../services/api";
import PotStatus from "../components/PotStatus";
import OwnerSidebar from "../components/OwnerSidebar";
import TopNavbar from "../components/TopNavbar";
import MobileMoneyModal from "../components/MobileMoneyModal";

const STATUS_OPTIONS = ["pending", "accepted", "preparing", "delivering", "completed", "cancelled"];
const OPEN_STATUSES = ["pending", "accepted", "preparing", "delivering"];

export default function OwnerDashboard() {
  const [reviews, setReviews] = useState([]);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      const res = await getOwnerOrders();
      setOrders(res?.data || []);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadNotifications = useCallback(async () => {
    try {
      const res = await getOwnerNotifications();
      setNotifications(res?.data || []);
      setUnreadCount(res?.unreadCount || 0);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const loadSubscription = useCallback(async () => {
    try {
      const res = await getOwnerSubscriptionStatus();
      setSubscription(res?.data || null);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    api.get("/reviews/owner").then((res) => setReviews(res.data)).catch(console.log);
    Promise.all([loadOrders(), loadNotifications(), loadSubscription()]).finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePaymentSuccess = async () => {
    setShowPaymentModal(false);
    await loadSubscription();
    setPaymentNotice({ type: "success", text: "Subscription active! You can now manage your restaurant." });
  };

  const handleStatusChange = async (orderId, status) => {
    try {
      await updateOrderStatus(orderId, status);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    } catch (error) {
      console.error(error);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await markOwnerNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error(error);
    }
  };

  // Display-only figures, derived from data already fetched above.
  const pendingOrderCount = useMemo(
    () => orders.filter((o) => OPEN_STATUSES.includes(o.status)).length,
    [orders]
  );
  const revenue = useMemo(
    () => orders.filter((o) => o.status === "completed").reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0),
    [orders]
  );
  const avgRating = useMemo(() => {
    if (reviews.length === 0) return null;
    return (reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length).toFixed(1);
  }, [reviews]);

  return (
    <div className="d-flex">
      <OwnerSidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container-fluid p-4">
          <div className="d-flex justify-content-between align-items-end flex-wrap gap-2 mb-4">
            <h1 className="page-title mb-0">Owner Dashboard</h1>

            {subscription && (
              <span
                className={`pot-status pot-status--${
                  !subscription.isSubscribed ? "urgent" : subscription.inGracePeriod ? "cooking" : "done"
                }`}
              >
                {!subscription.isSubscribed
                  ? "Subscription inactive"
                  : subscription.inGracePeriod
                    ? `Grace period — renew by ${new Date(subscription.expiresAt).toLocaleDateString()}`
                    : `Active — renews ${new Date(subscription.expiresAt).toLocaleDateString()}`}
              </span>
            )}
          </div>

          {!loading && (
            <div className="stat-grid">
              <div className="stat-card" style={{ "--accent-color": "var(--pepper)" }}>
                <div className="stat-card__label">Orders in progress</div>
                <div className="stat-card__value">{pendingOrderCount}</div>
              </div>
              <div className="stat-card" style={{ "--accent-color": "var(--cassava)" }}>
                <div className="stat-card__label">Completed revenue</div>
                <div className="stat-card__value" style={{ fontSize: 21 }}>{revenue.toLocaleString()} F</div>
              </div>
              <div className="stat-card" style={{ "--accent-color": "var(--palmwine-dark)" }}>
                <div className="stat-card__label">Average rating</div>
                <div className="stat-card__value">{avgRating ?? "—"}{avgRating ? " ★" : ""}</div>
              </div>
              <div className="stat-card" style={{ "--accent-color": "var(--aubergine)" }}>
                <div className="stat-card__label">Unread notifications</div>
                <div className="stat-card__value">{unreadCount}</div>
              </div>
            </div>
          )}

          {paymentNotice && (
            <div
              className="mb-3 d-flex align-items-center gap-2"
              style={{
                padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
                background: paymentNotice.type === "success" ? "var(--cassava-soft)" : "var(--pepper-soft)",
                color: paymentNotice.type === "success" ? "var(--cassava)" : "var(--pepper-dark)",
              }}
            >
              <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
              {paymentNotice.text}
            </div>
          )}

          {!loading && subscription && subscription.isSubscribed && subscription.inGracePeriod && (
            <div
              className="mb-4 d-flex align-items-center gap-3 flex-wrap"
              style={{ padding: "14px 20px", borderRadius: "var(--radius-sm)", background: "var(--palmwine-soft)", color: "var(--ink)", fontSize: 14 }}
            >
              <i className="bi bi-hourglass-split fs-5" aria-hidden="true"></i>
              <span style={{ flex: 1, minWidth: 240 }}>
                Your subscription payment didn't go through, but you have a 3-day grace period —
                you can still manage your restaurant until{" "}
                <strong>{new Date(subscription.expiresAt).toLocaleDateString()}</strong> plus 3 days.
                Renew now via Mobile Money to avoid losing access.
              </span>
              <button className="btn btn-outline-soft btn-sm" onClick={() => setShowPaymentModal(true)}>
                Renew now
              </button>
            </div>
          )}

          {!loading && subscription && !subscription.isSubscribed && (
            <div className="card-soft text-center mb-4" style={{ padding: 36 }}>
              <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--pepper-soft)", color: "var(--pepper-dark)", width: 56, height: 56 }}>
                <i className="bi bi-lock-fill" aria-hidden="true"></i>
              </div>
              <h4 style={{ marginBottom: 8 }}>Activate your owner subscription</h4>
              <p className="text-muted mb-3" style={{ maxWidth: 460, margin: "0 auto 20px" }}>
                Managing your restaurant, menu, and photos requires an active subscription —{" "}
                {subscription.price} FCFA/month, billed via Mobile Money. Your orders and notifications
                below still work even if your subscription has lapsed, so you won't lose track of anything.
              </p>
              <button className="btn btn-pepper btn-ripple" style={{ padding: "11px 26px" }} onClick={() => setShowPaymentModal(true)}>
                <i className="bi bi-phone me-2" aria-hidden="true"></i>Subscribe — {subscription.price} FCFA/month
              </button>
            </div>
          )}

          {showPaymentModal && (
            <MobileMoneyModal
              title="Subscribe as Restaurant Owner"
              amountLabel={`${subscription?.price || 10000} FCFA / month`}
              startCheckout={createOwnerCheckoutSession}
              onSuccess={handlePaymentSuccess}
              onClose={() => setShowPaymentModal(false)}
            />
          )}

          {loading ? (
            <div className="stat-grid">
              {[0, 1, 2].map((i) => (
                <div className="skeleton" style={{ height: 140, borderRadius: "var(--radius-md)" }} key={i} />
              ))}
            </div>
          ) : (
            <>
              {/* NOTIFICATIONS */}
              <div className="card-soft mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <h3 className="mb-0" style={{ fontSize: 18 }}>Notifications</h3>
                  {unreadCount > 0 && <span className="tab-count">{unreadCount} new</span>}
                </div>

                {notifications.length === 0 ? (
                  <p className="text-muted mb-0">No notifications yet.</p>
                ) : (
                  <div>
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="d-flex justify-content-between align-items-center py-2"
                        style={{ borderBottom: "1px solid var(--line)", fontWeight: n.is_read ? 400 : 600 }}
                      >
                        <span>{n.message}</span>
                        {!n.is_read && (
                          <button className="btn btn-outline-soft btn-sm" onClick={() => handleMarkRead(n.id)}>
                            Mark read
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ORDERS */}
              <div className="card-soft mb-4">
                <h3 className="mb-3" style={{ fontSize: 18 }}>Orders</h3>

                {orders.length === 0 ? (
                  <p className="text-muted mb-0">No orders yet.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle">
                      <thead>
                        <tr style={{ fontSize: 13, color: "var(--muted)" }}>
                          <th>#</th>
                          <th>Restaurant</th>
                          <th>Customer</th>
                          <th>Delivery</th>
                          <th>Total</th>
                          <th>Status</th>
                          <th>Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((order) => (
                          <tr key={order.id}>
                            <td style={{ fontFamily: "var(--font-mono)" }}>#{order.id}</td>
                            <td>{order.restaurant_name}</td>
                            <td>{order.customer_name}<br /><small className="text-muted">{order.customer_phone}</small></td>
                            <td style={{ maxWidth: 220 }}>
                              {order.delivery_address && (
                                <div style={{ fontSize: 13 }}>{order.delivery_address}</div>
                              )}
                              {order.delivery_lat && order.delivery_lng ? (
                                <a
                                  href={`https://www.openstreetmap.org/?mlat=${order.delivery_lat}&mlon=${order.delivery_lng}#map=17/${order.delivery_lat}/${order.delivery_lng}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  style={{ color: "var(--pepper-dark)", fontSize: 12.5, fontWeight: 600 }}
                                >
                                  <i className="bi bi-geo-alt me-1" aria-hidden="true"></i>View on map
                                </a>
                              ) : (
                                <span className="text-muted" style={{ fontSize: 12.5 }}>No location set</span>
                              )}
                            </td>
                            <td style={{ fontFamily: "var(--font-mono)" }}>{order.total_amount} FCFA</td>
                            <td>
                              <div className="d-flex flex-column gap-1">
                                <PotStatus status={order.status} />
                                {order.status === "completed" && order.delivery_confirmed_by === "customer" && (
                                  <span style={{ fontSize: 11, color: "var(--cassava)", fontWeight: 600 }}>
                                    <i className="bi bi-patch-check-fill me-1"></i>Confirmed by customer
                                  </span>
                                )}
                                <select
                                  className="form-select form-select-sm"
                                  value={order.status}
                                  onChange={(e) => handleStatusChange(order.id, e.target.value)}
                                  style={{ fontSize: 12 }}
                                >
                                  {STATUS_OPTIONS.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                  ))}
                                </select>
                              </div>
                            </td>
                            <td style={{ fontSize: 13, color: "var(--muted)" }}>
                              {new Date(order.created_at).toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* REVIEWS */}
              <div className="card-soft">
                <h3 className="mb-3" style={{ fontSize: 18 }}>Reviews</h3>

                {reviews.length === 0 ? (
                  <p className="text-muted mb-0">No reviews yet.</p>
                ) : (
                  reviews.map((r) => (
                    <div key={r.id} className="py-2" style={{ borderBottom: "1px solid var(--line)" }}>
                      <b>{r.username}</b>
                      <p className="mb-1">{r.comment}</p>
                      <span style={{ color: "var(--palmwine-dark)" }}>
                        <i className="bi bi-star-fill me-1" aria-hidden="true"></i>{r.rating}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
