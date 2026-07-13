import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../services/api";
import authBg from "../assets/backgrounds/stew-bowl.webp";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    phone: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Light client-side checks - the backend re-validates everything
  // regardless, this is just for instant feedback
  const emailValid = form.email === "" || EMAIL_REGEX.test(form.email);
  const passwordValid = form.password === "" || form.password.length >= 6;
  const canSubmit =
    form.username.trim().length >= 2 &&
    EMAIL_REGEX.test(form.email) &&
    form.password.length >= 6;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!canSubmit) {
      setError("Please check the highlighted fields below.");
      return;
    }

    setSubmitting(true);

    try {
      await API.post("/users/register", form);

      // Send the user straight to login instead of leaving them on this page
      navigate("/login?registered=1");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Something went wrong. Please try again.");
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
            Join and start discovering
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14.5, maxWidth: 320, margin: 0 }}>
            Get AI-matched recipes and order from restaurants near you, all in one place.
          </p>
        </div>
      </div>

      <div className="auth-shell__form">
        <div style={{ maxWidth: 400, width: "100%" }}>
          <div className="text-center mb-4">
            <div className="brand-wordmark brand-wordmark--lg brand-wordmark--on-light">
              <span className="brand-wordmark__accent">ML</span>&nbsp;Meal&nbsp;Labs
            </div>
            <h2 className="page-title mb-1" style={{ marginBottom: 4 }}>Create your account</h2>
            <p className="text-muted" style={{ fontSize: 14 }}>Join and start discovering meals near you</p>
          </div>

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
            <label className="form-label">Username</label>
            <input
              className="form-control mb-3"
              name="username"
              placeholder="Your name"
              value={form.username}
              onChange={handleChange}
              autoComplete="name"
              required
            />

            <label className="form-label">Email</label>
            <input
              className="form-control mb-1"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              style={!emailValid ? { borderColor: "var(--danger)" } : {}}
              required
            />
            {!emailValid && (
              <p className="mb-2" style={{ fontSize: 12.5, color: "var(--danger)" }}>Enter a valid email address.</p>
            )}
            {emailValid && <div className="mb-3" />}

            <label className="form-label">Password</label>
            <div className="position-relative mb-1">
              <input
                className="form-control"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="At least 6 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                style={{ paddingRight: 44, ...(!passwordValid ? { borderColor: "var(--danger)" } : {}) }}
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
            {!passwordValid && (
              <p className="mb-2" style={{ fontSize: 12.5, color: "var(--danger)" }}>Password must be at least 6 characters.</p>
            )}
            {passwordValid && <div className="mb-3" />}

            <label className="form-label">Phone</label>
            <input
              className="form-control mb-4"
              name="phone"
              placeholder="e.g. 6XX XXX XXX"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
            />

            <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "12px 0" }}>
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="text-center mt-4 mb-0" style={{ fontSize: 14 }}>
            Already have an account? <Link to="/login" style={{ color: "var(--pepper-dark)", fontWeight: 600 }}>Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
