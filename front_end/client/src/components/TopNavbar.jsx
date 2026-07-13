import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getNotifications, getOwnerNotifications } from "../services/api";
import { useCart } from "../context/CartContext";
import { requestNotificationPermission, showBrowserNotification } from "../utils/browserNotify";
import LanguageSwitcher from "./LanguageSwitcher";

const POLL_INTERVAL_MS = 20000;

const TopNavbar = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const [unreadCount, setUnreadCount] = useState(0);
  const cart = useCart();

  // Highest notification id we've already surfaced (either on first load,
  // or as a live browser notification) - lets the poll below tell "new
  // since last check" apart from "already seen", without ever double-firing.
  const lastSeenIdRef = useRef(null);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    let cancelled = false;

    const fetchNotifications = async (isFirstLoad) => {
      try {
        const res =
          user.role === "owner" ? await getOwnerNotifications() : await getNotifications();
        if (cancelled) return;

        setUnreadCount(res?.unreadCount || 0);

        const list = res?.data || [];
        const newestId = list[0]?.id ?? null;

        if (isFirstLoad) {
          // Don't blast a phone notification for every unread item that
          // already existed before this tab was open - just set the
          // baseline so future polls can detect what's actually new.
          lastSeenIdRef.current = newestId;
          return;
        }

        const unseen = list.filter(
          (n) => lastSeenIdRef.current == null || n.id > lastSeenIdRef.current
        );

        unseen.forEach((n) => {
          showBrowserNotification(t("sidebar.brand"), {
            body: n.message,
            tag: `notification-${n.id}`,
            onClick: () => navigate(user.role === "owner" ? "/owner" : "/dashboard/notifications"),
          });
        });

        if (newestId != null) lastSeenIdRef.current = newestId;
      } catch (error) {
        console.error(error);
      }
    };

    fetchNotifications(true);
    const interval = setInterval(() => fetchNotifications(false), POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.role]);

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const goToNotifications = () => {
    if (user.role === "owner") {
      navigate("/owner");
    } else {
      navigate("/dashboard/notifications");
    }
  };

  return (
    <div className="app-topbar">
      <div className="app-topbar__greeting">
        {t("nav.welcomeBack", { name: user?.username || t("nav.there") })}
      </div>

      <div className="d-flex align-items-center gap-2">
        <LanguageSwitcher className="me-1" />

        <button
          className="site-navbar__icon-btn position-relative"
          onClick={goToNotifications}
          aria-label={t("nav.notifications")}
        >
          <i className="bi bi-bell" aria-hidden="true"></i>
          {unreadCount > 0 && (
            <span
              className="position-absolute translate-middle badge rounded-pill"
              style={{ top: 6, right: 2, background: "var(--pepper-dark)", fontSize: 10 }}
            >
              {unreadCount}
            </span>
          )}
        </button>

        <button
          className="site-navbar__icon-btn position-relative"
          onClick={() => navigate("/cart")}
          aria-label={t("nav.cart")}
        >
          <i className="bi bi-cart3" aria-hidden="true"></i>
          {cart.itemCount > 0 && (
            <span
              className="position-absolute translate-middle badge rounded-pill"
              style={{ top: 6, right: 2, background: "var(--pepper-dark)", fontSize: 10 }}
            >
              {cart.itemCount}
            </span>
          )}
        </button>

        <div className="d-flex align-items-center gap-2 ms-2">
          <div className="app-topbar__avatar">
            {user?.username?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <span className="fw-semibold d-none d-md-inline">{user?.username || t("nav.user")}</span>
        </div>

        <button className="btn btn-outline-soft btn-sm ms-2" onClick={logout}>
          {t("common.logout")}
        </button>
      </div>
    </div>
  );
};

export default TopNavbar;
