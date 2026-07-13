import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import API from "../services/api";
import authBg from "../assets/backgrounds/stew-bowl.webp";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Register() {
  const navigate = useNavigate();
  const { t } = useTranslation();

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
      setError(t("register.validationSummary"));
      return;
    }

    setSubmitting(true);

    try {
      await API.post("/users/register", form);

      // Send the user straight to login instead of leaving them on this page
      navigate("/login?registered=1");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || t("common.genericError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell fade-in">
      <div className="auth-shell__art" style={{ backgroundImage: `url(${authBg})` }}>
        <div className="auth-shell__art-content">
          <span className="eyebrow" style={{ color: "var(--palmwine)" }}>{t("sidebar.brand")}</span>
          <h2 style={{ color: "#fff", fontSize: 28, marginTop: 10, marginBottom: 10 }}>
            {t("register.heroTitle")}
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14.5, maxWidth: 320, margin: 0 }}>
            {t("register.heroSubtitle")}
          </p>
        </div>
      </div>

      <div className="auth-shell__form">
        <div style={{ maxWidth: 400, width: "100%" }}>
          <div className="text-center mb-4">
            <div className="brand-wordmark brand-wordmark--lg brand-wordmark--on-light">
              <span className="brand-wordmark__accent">ML</span>&nbsp;{t("sidebar.brand")}
            </div>
            <h2 className="page-title mb-1" style={{ marginBottom: 4 }}>{t("register.title")}</h2>
            <p className="text-muted" style={{ fontSize: 14 }}>{t("register.subtitle")}</p>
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
            <label className="form-label">{t("forms.username")}</label>
            <input
              className="form-control mb-3"
              name="username"
              placeholder={t("forms.usernamePlaceholder")}
              value={form.username}
              onChange={handleChange}
              autoComplete="name"
              required
            />

            <label className="form-label">{t("forms.email")}</label>
            <input
              className="form-control mb-1"
              type="email"
              name="email"
              placeholder={t("forms.emailPlaceholder")}
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              style={!emailValid ? { borderColor: "var(--danger)" } : {}}
              required
            />
            {!emailValid && (
              <p className="mb-2" style={{ fontSize: 12.5, color: "var(--danger)" }}>{t("register.invalidEmail")}</p>
            )}
            {emailValid && <div className="mb-3" />}

            <label className="form-label">{t("forms.password")}</label>
            <div className="position-relative mb-1">
              <input
                className="form-control"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder={t("forms.passwordMin")}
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
                aria-label={showPassword ? t("forms.hidePassword") : t("forms.showPassword")}
              >
                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true"></i>
              </button>
            </div>
            {!passwordValid && (
              <p className="mb-2" style={{ fontSize: 12.5, color: "var(--danger)" }}>{t("register.invalidPassword")}</p>
            )}
            {passwordValid && <div className="mb-3" />}

            <label className="form-label">{t("forms.phone")}</label>
            <input
              className="form-control mb-4"
              name="phone"
              placeholder={t("forms.phonePlaceholder")}
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
            />

            <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "12px 0" }}>
              {submitting ? t("register.submitting") : t("register.submit")}
            </button>
          </form>

          <p className="text-center mt-4 mb-0" style={{ fontSize: 14 }}>
            {t("register.haveAccount")} <Link to="/login" style={{ color: "var(--pepper-dark)", fontWeight: 600 }}>{t("register.loginLink")}</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
