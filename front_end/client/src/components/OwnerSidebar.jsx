import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const OwnerSidebar = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { name: t("ownerSidebar.dashboard"), path: "/owner", icon: "bi-speedometer2" },
    { name: t("ownerSidebar.myRestaurant"), path: "/owner/restaurant", icon: "bi-shop" },
    { name: t("ownerSidebar.manageMenu"), path: "/owner/menu", icon: "bi-journal-richtext" },
    { name: t("ownerSidebar.browseAsCustomer"), path: "/dashboard", icon: "bi-bag" },
  ];

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-text">
          <span className="brand-wordmark__accent">ML</span> {t("sidebar.brand")}
        </div>
        <div className="app-sidebar__brand-sub">{t("ownerSidebar.ownerDashboard")}</div>
      </div>

      <nav>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/owner"}
            className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}
          >
            <i className={`bi ${item.icon}`} />
            {item.name}
          </NavLink>
        ))}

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

export default OwnerSidebar;
