import { NavLink, useNavigate } from "react-router-dom";

const Sidebar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: "bi-speedometer2" },
    { name: "Nearby Restaurants", path: "/dashboard/restaurants", icon: "bi-geo-alt" },
    { name: "My Orders", path: "/dashboard/orders", icon: "bi-receipt" },
    { name: "Recipes", path: "/dashboard/recipes", icon: "bi-journal-richtext" },
    { name: "Saved Recipes", path: "/dashboard/saved", icon: "bi-heart" },
    { name: "Add Recipe", path: "/dashboard/add-recipe", icon: "bi-plus-circle" },
    { name: "AI Nutritionist", path: "/dashboard/ai", icon: "bi-heart-pulse" },
    { name: "Notifications", path: "/dashboard/notifications", icon: "bi-bell" },
    { name: "Profile", path: "/dashboard/profile", icon: "bi-person" },
  ];

  // Clients see "Become an Owner" as a way to request access; owners/admins
  // already have it, so they get a direct link to their other dashboard(s)
  if (user.role === "owner") {
    menuItems.push({ name: "Owner Dashboard", path: "/owner", icon: "bi-shop" });
  } else if (user.role === "admin") {
    menuItems.push({ name: "Owner Tools", path: "/owner", icon: "bi-shop" });
    menuItems.push({ name: "Admin Dashboard", path: "/admin", icon: "bi-speedometer2" });
  } else {
    menuItems.push({ name: "Become an Owner", path: "/become-owner", icon: "bi-shop" });
  }

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-text">
          <span className="brand-wordmark__accent">ML</span> Meal Labs
        </div>
        <div className="app-sidebar__brand-sub">Client dashboard</div>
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
        Back to site
      </NavLink>

      <button className="app-sidebar__logout" onClick={handleLogout}>
        <i className="bi bi-box-arrow-right me-2"></i>
        Logout
      </button>
    </div>
  );
};

export default Sidebar;
