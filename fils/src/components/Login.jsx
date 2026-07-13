import { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import API from "../services/api";
import authBg from "../assets/backgrounds/food-rustic.webp";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);
  const [justReset, setJustReset] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("registered") === "1") setJustRegistered(true);
    if (params.get("reset") === "1") setJustReset(true);
  }, [location.search]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await API.post("/users/login", form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      if (res.data.user.role === "admin") navigate("/admin");
      else if (res.data.user.role === "owner") navigate("/owner");
      else if (res.data.user.role === "client") navigate("/dashboard");
      else navigate("/");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Login failed. Check your details and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell fade-in">
      <div className="auth-shell__art" style={{ backgroundImage: `url(${authBg})` }}>
        <div className="auth-shell__art-content">
          <span className="eyebrow" style={{ color: "var(--palmwine)" }}>Meal Labs</span>
          <h2 style={{ color: "#fff", fontSize: 28, marginTop: 10, marginBottom: 10 }}>
            Good food, matched to you
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14.5, maxWidth: 320, margin: 0 }}>
            Sign in to pick up your saved recipes, past orders, and AI recommendations.
          </p>
        </div>
      </div>

      <div className="auth-shell__form">
        <div style={{ maxWidth: 380, width: "100%" }}>
          <div className="text-center mb-4">
            <div className="brand-wordmark brand-wordmark--lg brand-wordmark--on-light">
              <span className="brand-wordmark__accent">ML</span>&nbsp;Meal&nbsp;Labs
            </div>
            <h2 className="page-title mb-1" style={{ marginBottom: 4 }}>Welcome back</h2>
            <p className="text-muted" style={{ fontSize: 14 }}>Log in to your account</p>
          </div>

          {justRegistered && (
            <div
              className="mb-3 d-flex align-items-center gap-2"
              style={{
                background: "var(--cassava-soft)", color: "var(--cassava)",
                padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
              }}
            >
              <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
              Account created! Log in to continue.
            </div>
          )}

          {justReset && (
            <div
              className="mb-3 d-flex align-items-center gap-2"
              style={{
                background: "var(--cassava-soft)", color: "var(--cassava)",
                padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
              }}
            >
              <i className="bi bi-check-circle-fill" aria-hidden="true"></i>
              Password reset! Log in with your new password.
            </div>
          )}

          {error && (
            <div
              className="mb-3 d-flex align-items-center gap-2"
              style={{
                background: "var(--danger-soft)", color: "var(--danger)",
                padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
              }}
            >
              <i className="bi bi-exclamation-circle" aria-hidden="true"></i>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <label className="form-label">Email</label>
            <input
              className="form-control mb-3"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />

            <label className="form-label">Password</label>
            <div className="position-relative mb-2">
              <input
                className="form-control"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                style={{ paddingRight: 44 }}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="site-navbar__icon-btn"
                style={{ position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)", width: 34, height: 34, fontSize: 15 }}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true"></i>
              </button>
            </div>

            <div className="text-end mb-4">
              <Link to="/forgot-password" style={{ fontSize: 13, color: "var(--pepper-dark)", fontWeight: 600 }}>
                Forgot password?
              </Link>
            </div>

            <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "12px 0" }}>
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="text-center mt-4 mb-0" style={{ fontSize: 14 }}>
            Don't have an account? <Link to="/register" style={{ color: "var(--pepper-dark)", fontWeight: 600 }}>Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
