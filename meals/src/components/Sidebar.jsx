import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

const Sidebar = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { name: t("sidebar.dashboard"), path: "/dashboard", icon: "bi-speedometer2" },
    { name: t("sidebar.nearbyRestaurants"), path: "/dashboard/restaurants", icon: "bi-geo-alt" },
    { name: t("sidebar.myOrders"), path: "/dashboard/orders", icon: "bi-receipt" },
    { name: t("sidebar.recipes"), path: "/dashboard/recipes", icon: "bi-journal-richtext" },
    { name: t("sidebar.savedRecipes"), path: "/dashboard/saved", icon: "bi-heart" },
    { name: t("sidebar.addRecipe"), path: "/dashboard/add-recipe", icon: "bi-plus-circle" },
    { name: t("sidebar.aiNutritionist"), path: "/dashboard/ai", icon: "bi-heart-pulse" },
    { name: t("sidebar.notifications"), path: "/dashboard/notifications", icon: "bi-bell" },
    { name: t("sidebar.profile"), path: "/dashboard/profile", icon: "bi-person" },
  ];

  // Clients see "Become an Owner" as a way to request access; owners/admins
  // already have it, so they get a direct link to their other dashboard(s)
  if (user.role === "owner") {
    menuItems.push({ name: t("sidebar.ownerDashboard"), path: "/owner", icon: "bi-shop" });
  } else if (user.role === "admin") {
    menuItems.push({ name: t("sidebar.ownerTools"), path: "/owner", icon: "bi-shop" });
    menuItems.push({ name: t("sidebar.adminDashboard"), path: "/admin", icon: "bi-speedometer2" });
  } else {
    menuItems.push({ name: t("sidebar.becomeOwner"), path: "/become-owner", icon: "bi-shop" });
  }

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-text">
          <span className="brand-wordmark__accent">ML</span> {t("sidebar.brand")}
        </div>
        <div className="app-sidebar__brand-sub">{t("sidebar.clientDashboard")}</div>
      </div>

      <nav>
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `app-sidebar__link ${isActive ? "active" : ""}`
            }
          >
            <i className={`bi ${item.icon}`} />
            {item.name}
          </NavLink>
        ))}
      </nav>

      <NavLink to="/" className="app-sidebar__link" style={{ margin: "0 16px 4px" }}>
        <i className="bi bi-house" />
        {t("sidebar.backToSite")}
      </NavLink>

      <button className="app-sidebar__logout" onClick={handleLogout}>
        <i className="bi bi-box-arrow-right me-2"></i>
        {t("common.logout")}
      </button>
    </div>
  );
};

export default Sidebar;
