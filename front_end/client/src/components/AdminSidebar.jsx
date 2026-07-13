import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const AdminSidebar = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-text">
          <span className="brand-wordmark__accent">ML</span> {t("sidebar.brand")}
        </div>
        <div className="app-sidebar__brand-sub">{t("adminSidebar.adminDashboard")}</div>
      </div>

      <nav>
        <NavLink to="/admin" end className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}>
          <i className="bi bi-speedometer2" />
          {t("adminSidebar.dashboard")}
        </NavLink>

        <NavLink to="/owner" className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}>
          <i className="bi bi-shop" />
          {t("adminSidebar.ownerTools")}
        </NavLink>

        <NavLink to="/dashboard" className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}>
          <i className="bi bi-bag" />
          {t("adminSidebar.browseAsCustomer")}
        </NavLink>

        <NavLink to="/" className="app-sidebar__link">
          <i className="bi bi-house" />
          {t("sidebar.backToSite")}
        </NavLink>
      </nav>

      <button className="app-sidebar__logout" onClick={handleLogout}>
        <i className="bi bi-box-arrow-right me-2"></i>
        {t("common.logout")}
      </button>
    </div>
  );
};

export default AdminSidebar;
