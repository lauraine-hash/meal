import { NavLink, useNavigate } from "react-router-dom";

const AdminSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <div className="app-sidebar">
      <div className="app-sidebar__brand">
        <div className="app-sidebar__brand-text">
          <span className="brand-wordmark__accent">ML</span> Meal Labs
        </div>
        <div className="app-sidebar__brand-sub">Admin dashboard</div>
      </div>

      <nav>
        <NavLink to="/admin" end className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}>
          <i className="bi bi-speedometer2" />
          Dashboard
        </NavLink>

        <NavLink to="/owner" className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}>
          <i className="bi bi-shop" />
          Owner Tools
        </NavLink>

        <NavLink to="/dashboard" className={({ isActive }) => `app-sidebar__link ${isActive ? "active" : ""}`}>
          <i className="bi bi-bag" />
          Browse as Customer
        </NavLink>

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

export default AdminSidebar;
