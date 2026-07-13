import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Login from "./components/Login";
import Register from "./components/Register";
import ForgotPassword from "./pages/ForgotPassword";
import Recieptdetail from "./pages/Recieptdetail";
import LanguageSwitcher from "./components/LanguageSwitcher";

import Restaurant from "./pages/Restaurant";
import RestaurantDetail from "./pages/RestaurantDetail";
import Cart from "./pages/Cart";

import ProtectedRoutes from "./components/ProtectedRoutes";
import { CartProvider, useCart } from "./context/CartContext";

import OwnerDashboard from "./pages/OwnerDashboard";
import ManageRestaurant from "./pages/ManageRestaurant";
import ManageMenu from "./pages/ManageMenu";
import AdminDashboard from "./pages/AdminDashboard";
import BecomeOwner from "./pages/BecomeOwner";

/* =========================
   USER DASHBOARD IMPORTS
========================= */
import Dashboard from "./dashboard/Dashboard";
import SavedRecipes from "./dashboard/SavedRecipes";
import AddRecipe from "./dashboard/AddRecipe";
import Notifications from "./dashboard/Notifications";
import Profile from "./dashboard/Profile";
import NearbyRestaurants from "./dashboard/NearbyRestaurants";
import MyOrders from "./dashboard/MyOrders";
import AIAssistant from "./dashboard/AIAssistant";

import "./App.css";
import "./styles/theme.css";

// Routes that render their own full-bleed Sidebar + TopNavbar layout.
// These must NOT also get the marketing navbar/container/footer, or you
// get double chrome and a squeezed content area.
const APP_SHELL_PREFIXES = ["/dashboard", "/owner", "/admin"];

function isAppShellRoute(pathname) {
  return APP_SHELL_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function MarketingNav() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem("user")) || null;
  const cart = useCart();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const dashboardPath =
    user?.role === "admin" ? "/admin" : user?.role === "owner" ? "/owner" : "/dashboard";

  return (
    <nav className="site-navbar navbar navbar-expand-lg" aria-label={t("nav.mainNavigation")}>
      <div className="container d-flex align-items-center">
        <Link className="navbar-brand d-flex align-items-center" to="/" style={{ textDecoration: "none" }}>
          <span className="brand-wordmark brand-wordmark--md brand-wordmark--on-dark">
            <span className="brand-wordmark__accent">ML</span>&nbsp;Meal&nbsp;Labs
          </span>
        </Link>

        {/* Primary nav - underline-on-hover links */}
        <div className="d-none d-md-flex align-items-center gap-4 ms-4 me-auto">
          <Link to="/recipes" className="site-navbar__link">{t("sidebar.recipes")}</Link>
          <Link to="/restaurants" className="site-navbar__link">{t("sidebar.nearbyRestaurants")}</Link>
        </div>

        {/* Language switcher - visible to everyone, logged in or not */}
        <LanguageSwitcher className="me-2" />

        {/* Cart icon - always visible */}
        <button
          className="site-navbar__icon-btn position-relative me-2"
          onClick={() => navigate("/cart")}
          aria-label={t("nav.cart")}
        >
          <i className="bi bi-cart3" aria-hidden="true"></i>
          {cart.itemCount > 0 && (
            <span
              className="position-absolute translate-middle badge rounded-pill"
              style={{ top: 4, right: -2, background: "var(--pepper-dark)", fontSize: 10 }}
            >
              {cart.itemCount}
            </span>
          )}
        </button>

        {/* Auth-aware actions - the only real CTAs */}
        <div className="d-flex align-items-center gap-2">
          {!user ? (
            <>
              <Link className="btn btn-outline-soft btn-sm" to="/login" style={{ textDecoration: "none" }}>
                {t("auth.login")}
              </Link>
              <Link className="btn btn-pepper btn-ripple btn-sm" to="/register" style={{ textDecoration: "none" }}>
                {t("auth.register")}
              </Link>
            </>
          ) : (
            <>
              <Link className="btn btn-pepper btn-ripple btn-sm" to={dashboardPath} style={{ textDecoration: "none" }}>
                {t("sidebar.dashboard")}
              </Link>
              <button
                className="btn btn-outline-soft btn-sm"
                onClick={handleLogout}
              >
                {t("common.logout")}
              </button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<Landing />} />
      <Route path="/recipes" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      <Route path="/recipe/:id" element={<Recieptdetail />} />
      <Route path="/restaurants" element={<Restaurant />} />
      <Route path="/restaurant/:id" element={<RestaurantDetail />} />

      <Route path="/cart" element={<Cart />} />

      {/* BECOME AN OWNER */}
      <Route
        path="/become-owner"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <BecomeOwner />
          </ProtectedRoutes>
        }
      />

      {/* ADMIN DASHBOARD */}
      <Route
        path="/admin"
        element={
          <ProtectedRoutes role="admin">
            <AdminDashboard />
          </ProtectedRoutes>
        }
      />

      {/* OWNER DASHBOARD */}
      <Route
        path="/owner"
        element={
          <ProtectedRoutes role={["owner", "admin"]}>
            <OwnerDashboard />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/owner/restaurant"
        element={
          <ProtectedRoutes role={["owner", "admin"]}>
            <ManageRestaurant />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/owner/menu"
        element={
          <ProtectedRoutes role={["owner", "admin"]}>
            <ManageMenu />
          </ProtectedRoutes>
        }
      />

      {/* CLIENT DASHBOARD */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <Dashboard />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/recipes"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <Home />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/saved"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <SavedRecipes />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/add-recipe"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <AddRecipe />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/notifications"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <Notifications />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/profile"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <Profile />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/restaurants"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <NearbyRestaurants />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/orders"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <MyOrders />
          </ProtectedRoutes>
        }
      />

      <Route
        path="/dashboard/ai"
        element={
          <ProtectedRoutes role={["client", "owner", "admin"]}>
            <AIAssistant />
          </ProtectedRoutes>
        }
      />
    </Routes>
  );
}

function Shell() {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  // Dashboard-style pages (client/owner/admin) render their own full-bleed
  // Sidebar + TopNavbar - skip the marketing chrome entirely for these.
  if (isAppShellRoute(pathname)) {
    return <AppRoutes />;
  }

  return (
    <>
      <MarketingNav />

      <div className="container mt-4 fade-in">
        <AppRoutes />
      </div>

      <footer className="app-footer">
        <div className="container">
          <div className="row gy-4">
            <div className="col-12 col-md-4">
              <span className="brand-wordmark brand-wordmark--md brand-wordmark--on-dark">
                <span className="brand-wordmark__accent">ML</span>&nbsp;Meal&nbsp;Labs
              </span>
              <p className="mt-3 mb-0" style={{ color: "rgba(255,255,255,0.55)", fontSize: 13.5, maxWidth: 320 }}>
                {t("footer.tagline")}
              </p>
            </div>

            <div className="col-6 col-md-2">
              <div className="app-footer__heading">{t("footer.explore")}</div>
              <Link to="/recipes">{t("sidebar.recipes")}</Link>
              <Link to="/restaurants">{t("sidebar.nearbyRestaurants")}</Link>
              <Link to="/dashboard/ai">{t("landing.askAi")}</Link>
            </div>

            <div className="col-6 col-md-2">
              <div className="app-footer__heading">{t("footer.account")}</div>
              <Link to="/login">{t("auth.login")}</Link>
              <Link to="/register">{t("auth.register")}</Link>
              <Link to="/become-owner">{t("sidebar.becomeOwner")}</Link>
            </div>

            <div className="col-12 col-md-4">
              <div className="app-footer__heading">{t("footer.newsletterTitle")}</div>
              <p className="mb-2" style={{ color: "rgba(255,255,255,0.55)", fontSize: 13.5 }}>
                {t("footer.newsletterText")}
              </p>
              <div className="d-flex gap-2">
                <input type="email" className="form-control form-control-sm" placeholder={t("forms.emailPlaceholder")} aria-label={t("forms.email")} style={{ maxWidth: 220 }} />
                <button className="btn btn-pepper btn-ripple btn-sm">{t("footer.subscribe")}</button>
              </div>
            </div>
          </div>

          <div className="app-footer__bottom">
            <span>&copy; {new Date().getFullYear()} {t("footer.rightsReserved")}</span>
          </div>
        </div>
      </footer>
    </>
  );
}

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
