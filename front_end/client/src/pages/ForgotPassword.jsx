import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { forgotPassword, resetPassword } from "../services/api";
import authBg from "../assets/backgrounds/food-rustic.webp";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ForgotPassword() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [stage, setStage] = useState("email"); // "email" | "code"
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setError(null);

    if (!EMAIL_REGEX.test(email)) {
      setError(t("forgot.invalidEmail"));
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPassword(email);
      setInfo(res?.message || t("forgot.sentInfo"));
      setStage("code");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || t("common.genericError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await forgotPassword(email);
      setInfo(res?.message || t("forgot.resentInfo"));
    } catch (err) {
      console.error(err);
      setError(t("forgot.resendError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError(null);

    if (code.trim().length !== 6) {
      setError(t("forgot.invalidCode"));
      return;
    }
    if (newPassword.length < 6) {
      setError(t("register.invalidPassword"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setError(t("forgot.passwordMismatch"));
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({ email, code: code.trim(), newPassword });
      navigate("/login?reset=1");
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || t("forgot.resetError"));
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
            {t("forgot.heroTitle")}
          </h2>
          <p style={{ color: "rgba(255,255,255,0.8)", fontSize: 14.5, maxWidth: 320, margin: 0 }}>
            {t("forgot.heroSubtitle")}
          </p>
        </div>
      </div>

      <div className="auth-shell__form">
        <div style={{ maxWidth: 380, width: "100%" }}>
          <div className="text-center mb-4">
            <div className="brand-wordmark brand-wordmark--lg brand-wordmark--on-light">
              <span className="brand-wordmark__accent">ML</span>&nbsp;Meal&nbsp;Labs
            </div>
            <h2 className="page-title mb-1" style={{ marginBottom: 4 }}>
              {stage === "email" ? t("forgot.title") : t("forgot.checkEmail")}
            </h2>
            <p className="text-muted" style={{ fontSize: 14 }}>
              {stage === "email"
                ? t("forgot.instructions")
                : t("forgot.codeSentTo", { email })}
            </p>
          </div>

          {info && stage === "code" && (
            <div
              className="mb-3 d-flex align-items-center gap-2"
              style={{
                background: "var(--cassava-soft)", color: "var(--cassava)",
                padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 13.5,
              }}
            >
              <i className="bi bi-envelope-check" aria-hidden="true"></i>
              {info}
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

          {stage === "email" ? (
            <form onSubmit={handleSendCode}>
              <label className="form-label">{t("forms.email")}</label>
              <input
                className="form-control mb-4"
                type="email"
                placeholder={t("forms.emailPlaceholder")}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
                required
              />

              <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "12px 0" }}>
                {submitting ? t("forgot.sending") : t("forgot.sendCode")}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetPassword}>
              <label className="form-label">{t("forgot.verificationCode")}</label>
              <input
                className="form-control mb-3"
                type="text"
                inputMode="numeric"
                maxLength={6}
                placeholder="123456"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                style={{ letterSpacing: 4, fontFamily: "var(--font-mono)", fontSize: 18, textAlign: "center" }}
                autoFocus
                required
              />

              <label className="form-label">{t("forgot.newPassword")}</label>
              <div className="position-relative mb-3">
                <input
                  className="form-control"
                  type={showPassword ? "text" : "password"}
                  placeholder={t("forms.passwordMin")}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  autoComplete="new-password"
                  style={{ paddingRight: 44 }}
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

              <label className="form-label">{t("forgot.confirmNewPassword")}</label>
              <input
                className="form-control mb-4"
                type={showPassword ? "text" : "password"}
                placeholder={t("forgot.confirmPlaceholder")}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "12px 0" }}>
                {submitting ? t("forgot.resetting") : t("forgot.resetPassword")}
              </button>

              <button
                type="button"
                onClick={handleResendCode}
                disabled={submitting}
                className="btn btn-outline-soft w-100 mt-2"
              >
                {t("forgot.resendCode")}
              </button>
            </form>
          )}

          <p className="text-center mt-4 mb-0" style={{ fontSize: 14 }}>
            <Link to="/login" style={{ color: "var(--pepper-dark)", fontWeight: 600 }}>
              <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>{t("forgot.backToLogin")}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
