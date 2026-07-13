import { useEffect, useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import { getNotifications, markNotificationRead } from "../services/api";

const Notifications = () => {
  const { t } = useTranslation();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const res = await getNotifications();
      // getNotifications() resolves to { success, data: [...], unreadCount }
      setNotifications(res?.data || []);
      setUnreadCount(res?.unreadCount || 0);
    } catch (error) {
      console.error(error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container p-4">
          <div className="d-flex align-items-center gap-2 mb-4">
            <h2 className="page-title mb-0">{t("notificationsPage.title")}</h2>
            {unreadCount > 0 && <span className="tab-count">{t("notificationsPage.newCount", { count: unreadCount })}</span>}
          </div>

          {loading ? (
            <div className="d-flex flex-column gap-2">
              {[0, 1, 2].map((i) => (
                <div className="skeleton" style={{ height: 62, borderRadius: "var(--radius-md)" }} key={i} />
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="card-soft text-center" style={{ padding: 40 }}>
              <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--pepper-soft)", color: "var(--pepper-dark)" }}>
                <i className="bi bi-bell" aria-hidden="true"></i>
              </div>
              <h5 className="mt-2 mb-1">{t("notificationsPage.caughtUp")}</h5>
              <p className="text-muted mb-0">{t("notificationsPage.empty")}</p>
            </div>
          ) : (
            <div className="d-flex flex-column gap-2 fade-in">
              {notifications.map((item) => (
                <div
                  key={item.id}
                  className="card-soft card-hover d-flex flex-row justify-content-between align-items-center gap-3"
                  style={{ fontWeight: item.is_read ? 400 : 600 }}
                >
                  <div className="d-flex align-items-start gap-2">
                    {!item.is_read && (
                      <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--pepper-dark)", marginTop: 6, flexShrink: 0 }} />
                    )}
                    <div>
                      <div>{item.message}</div>
                      <div className="text-muted" style={{ fontSize: 12, fontWeight: 400 }}>
                        {new Date(item.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>

                  {!item.is_read && (
                    <button className="btn btn-outline-soft btn-sm flex-shrink-0" onClick={() => handleMarkRead(item.id)}>
                      {t("notificationsPage.markRead")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Notifications;
