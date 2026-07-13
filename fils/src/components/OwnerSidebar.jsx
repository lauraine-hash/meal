import { NavLink, useNavigate } from "react-router-dom";

const OwnerSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const menuItems = [
    { name: "Dashboard", path: "/owner", icon: "bi-speedometer2" },
    { name: "My Restaurant", path: "/owner/restaurant", icon: "bi-shop" },
    { name: "Manage Menu", path: "/owner/menu", icon: "bi-journal-richtext" },
    { name: "Browse as Customer", path: "/dashboard", icon: "bi-bag" },
  ];

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-text">
          <span className="brand-wordmark__accent">ML</span> Meal Labs
        </div>
        <div className="app-sidebar__brand-sub">Owner dashboard</div>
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
          Back to site
        </NavLink>
      </nav>

      <button className="app-sidebar__logout" onClick={handleLogout}>
        <i className="bi bi-box-arrow-right me-2"></i>
        Logout
      </button>
    </div>
  );
};

export default OwnerSidebar;
