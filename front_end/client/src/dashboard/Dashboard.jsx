import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import StatsCard from "../components/StatsCard";
import RestaurantCard from "../components/RestaurantCard";
import { getDashboardStats, getNotifications, getChatMessages, getRestaurants } from "../services/api";
import { haversineKm } from "../utils/geo";

const ORDER_STATUS_ACCENT = {
  completed: "badge-soft--open",
  delivering: "badge-soft--warn",
  preparing: "badge-soft--warn",
  accepted: "badge-soft--warn",
  cancelled: "badge-soft--closed",
};

function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

const Dashboard = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const QUICK_ACTIONS = [
    { to: "/dashboard/recipes", icon: "bi-journal-richtext", label: t("dashboardView.quickRecipes") },
    { to: "/dashboard/restaurants", icon: "bi-geo-alt", label: t("dashboardView.quickRestaurants") },
    { to: "/dashboard/add-recipe", icon: "bi-plus-circle", label: t("dashboardView.quickAddRecipe") },
    { to: "/dashboard/ai", icon: "bi-heart-pulse", label: t("dashboardView.quickAi") },
  ];

  const [stats, setStats] = useState({
    totalSavedRecipes: 0,
    totalOrders: 0,
    totalFavorites: 0,
    recentOrders: [],
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentAiMessages, setRecentAiMessages] = useState([]);
  const [nearbyRestaurants, setNearbyRestaurants] = useState([]);
  const [userLocation, setUserLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getDashboardStats();
        const data = res?.data || {};

        setStats({
          totalSavedRecipes: data.totalSavedRecipes || 0,
          totalOrders: data.totalOrders || 0,
          totalFavorites: data.totalFavorites || 0,
          recentOrders: Array.isArray(data.recentOrders) ? data.recentOrders : [],
        });
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();

    getNotifications()
      .then((res) => setUnreadCount(res?.unreadCount || 0))
      .catch(() => {});

    getChatMessages()
      .then((res) => {
        const data = Array.isArray(res?.data) ? res.data : [];
        const aiMessages = data.filter((m) => m.sender !== "user").slice(-2).reverse();
        setRecentAiMessages(aiMessages);
      })
      .catch(() => {});

    getRestaurants()
      .then((res) => {
        const data = Array.isArray(res) ? res : res?.data || [];
        setNearbyRestaurants(data.slice(0, 3));
      })
      .catch(() => {});

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {},
        { timeout: 5000 }
      );
    }
  }, []);

  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container-fluid p-4">
          <div className="welcome-banner fade-in">
            <div>
              <div className="eyebrow" style={{ color: "var(--palmwine)", marginBottom: 8 }}>
                {t("dashboardView.welcomeBack")}
              </div>
              <h2 style={{ margin: 0, fontSize: 24 }}>{t("dashboardView.hello", { name: user?.username || t("nav.there") })} 👋</h2>
              <p style={{ margin: "6px 0 0", color: "rgba(255,255,255,0.75)", fontSize: 14.5 }}>
                {t("dashboardView.subtitle")}
              </p>
            </div>
            <button className="btn btn-pepper btn-ripple" onClick={() => navigate("/dashboard/recipes")}>
              {t("dashboardView.quickRecipes")}
            </button>
          </div>

          {loading ? (
            <div className="row mb-4">
              {[0, 1, 2, 3].map((i) => (
                <div className="col-md-3 mb-3" key={i}>
                  <div className="skeleton" style={{ height: 92, borderRadius: "var(--radius-md)" }} />
                </div>
              ))}
            </div>
          ) : (
            <div className="row mb-4">
              <StatsCard title={t("dashboardView.savedRecipes")} value={stats.totalSavedRecipes} accent="pepper" icon="bi-heart" />
              <StatsCard title={t("dashboardView.orders")} value={stats.totalOrders} accent="cassava" icon="bi-receipt" />
              <StatsCard title={t("dashboardView.favoriteRestaurants")} value={stats.totalFavorites} accent="palmwine" icon="bi-star" />
              <StatsCard title={t("dashboardView.notifications")} value={unreadCount} accent="aubergine" icon="bi-bell" />
            </div>
          )}

          <div className="row mb-4">
            {/* RECENT ACTIVITY */}
            <div className="col-md-6 mb-3">
              <div className="card-soft h-100 slide-up slide-up-1">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0" style={{ fontSize: 15.5 }}>{t("dashboardView.recentActivity")}</h5>
                  <Link to="/dashboard/orders" style={{ fontSize: 13, color: "var(--pepper-dark)", fontWeight: 600, textDecoration: "none" }}>
                    {t("common.viewAll")}
                  </Link>
                </div>

                {stats.recentOrders.length === 0 ? (
                  <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>{t("dashboardView.noRecentOrders")}</p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {stats.recentOrders.map((order) => (
                      <div key={order.id} className="d-flex justify-content-between align-items-center gap-2">
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600 }}>{order.restaurant_name}</div>
                          <div className="text-muted" style={{ fontSize: 12.5 }}>{formatDate(order.created_at)}</div>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <span style={{ fontFamily: "var(--font-mono)", fontSize: 13 }}>{t("cart.itemTotal", { total: order.total_amount })}</span>
                          <span className={`badge-soft ${ORDER_STATUS_ACCENT[order.status] || "badge-soft--neutral"}`}>
                            {t(`status.${order.status}`, order.status)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* RECENT AI RECOMMENDATIONS */}
            <div className="col-md-6 mb-3">
              <div className="card-soft h-100 slide-up slide-up-2">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h5 className="mb-0" style={{ fontSize: 15.5 }}>{t("dashboardView.recentAi")}</h5>
                  <Link to="/dashboard/ai" style={{ fontSize: 13, color: "var(--pepper-dark)", fontWeight: 600, textDecoration: "none" }}>
                    {t("dashboardView.openChat")}
                  </Link>
                </div>

                {recentAiMessages.length === 0 ? (
                  <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>
                    {t("dashboardView.noAi")}
                  </p>
                ) : (
                  <div className="d-flex flex-column gap-3">
                    {recentAiMessages.map((msg) => (
                      <div key={msg.id} className="d-flex gap-2">
                        <div className="icon-badge" style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--cassava)", color: "#fff", fontSize: 13, marginBottom: 0, flexShrink: 0 }}>
                          <i className="bi bi-heart-pulse" aria-hidden="true"></i>
                        </div>
                        <p className="mb-0 text-truncate-3" style={{ fontSize: 13, color: "var(--ink)" }}>
                          {msg.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* NEARBY RESTAURANTS */}
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 style={{ fontSize: 15.5, margin: 0 }}>{t("dashboardView.nearbyRestaurants")}</h5>
            <Link to="/dashboard/restaurants" style={{ fontSize: 13, color: "var(--pepper-dark)", fontWeight: 600, textDecoration: "none" }}>
              {t("common.viewAll")}
            </Link>
          </div>
          <div className="row mb-4">
            {nearbyRestaurants.length === 0 ? (
              <p className="text-muted">{t("dashboardView.noRestaurants")}</p>
            ) : (
              nearbyRestaurants.map((r, i) => {
                const distanceKm = userLocation
                  ? haversineKm(userLocation.lat, userLocation.lng, r.latitude, r.longitude)
                  : null;
                return (
                  <div className={`col-md-4 mb-3 slide-up slide-up-${i + 1}`} key={r.id}>
                    <RestaurantCard restaurant={r} distanceKm={distanceKm} />
                  </div>
                );
              })
            )}
          </div>

          <h5 style={{ fontSize: 15, marginBottom: 12, color: "var(--muted)" }}>{t("dashboardView.quickActions")}</h5>
          <div className="row">
            {QUICK_ACTIONS.map((action) => (
              <div className="col-md-3 mb-3" key={action.to}>
                <a
                  className="quick-action"
                  onClick={(e) => { e.preventDefault(); navigate(action.to); }}
                  href={action.to}
                >
                  <i className={`bi ${action.icon}`} style={{ fontSize: 18, color: "var(--pepper-dark)" }} />
                  <span style={{ fontSize: 14, fontWeight: 500 }}>{action.label}</span>
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
