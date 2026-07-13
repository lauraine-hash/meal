import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { getPaymentStatus } from "../services/api";

// Reusable "enter your Mobile Money phone number" flow. Handles the
// full CamPay UX: collect phone -> start collect -> poll status every
// 3s -> report success/failure back to the caller. Used by Cart
// (order checkout), AIAssistant, and OwnerDashboard (subscriptions).
//
// startCheckout: async (phone) => { reference } - the api.js call that
//   kicks off the CamPay collection for whatever this modal is paying for
// onSuccess: called once the poll sees status "successful"
// onClose: called when the user dismisses the modal (backdrop/X/cancel)
export default function MobileMoneyModal({ title, amountLabel, startCheckout, onSuccess, onClose }) {
  const { t } = useTranslation();
  const [phone, setPhone] = useState("");
  const [stage, setStage] = useState("input"); // input | waiting | failed
  const [error, setError] = useState(null);
  const pollRef = useRef(null);

  useEffect(() => () => clearInterval(pollRef.current), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (phone.replace(/\D/g, "").length < 9) {
      setError(t("mobileMoney.invalidNumber"));
      return;
    }

    setStage("waiting");

    try {
      const res = await startCheckout(phone);
      const reference = res?.reference;

      if (!reference) {
        setError(res?.message || t("mobileMoney.startError"));
        setStage("input");
        return;
      }

      pollRef.current = setInterval(async () => {
        try {
          const statusRes = await getPaymentStatus(reference);
          const status = statusRes?.data?.status;

          if (status === "successful") {
            clearInterval(pollRef.current);
            onSuccess();
          } else if (status === "failed") {
            clearInterval(pollRef.current);
            setStage("failed");
          }
        } catch (pollErr) {
          console.error(pollErr);
        }
      }, 3000);

      // Stop polling after 3 minutes if nothing happened - the prompt
      // likely timed out on the customer's phone
      setTimeout(() => {
        clearInterval(pollRef.current);
        setStage((s) => (s === "waiting" ? "failed" : s));
      }, 180000);
    } catch (err) {
      console.error(err);
      setError(err?.response?.data?.message || t("mobileMoney.startError"));
      setStage("input");
    }
  };

  return (
    <div
      style={{
        position: "fixed", inset: 0, background: "rgba(43,27,16,0.55)",
        display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1050,
      }}
      onClick={onClose}
    >
      <div
        className="card-soft fade-in"
        style={{ width: 380, maxWidth: "92vw", padding: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-start mb-2">
          <h5 className="mb-0" style={{ fontSize: 17 }}>{title}</h5>
          <button
            type="button"
            onClick={onClose}
            className="site-navbar__icon-btn"
            style={{ width: 30, height: 30, fontSize: 16, marginTop: -4, marginRight: -8 }}
            aria-label={t("mobileMoney.close")}
          >
            <i className="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        {amountLabel && (
          <p className="text-muted mb-3" style={{ fontSize: 13.5 }}>{amountLabel}</p>
        )}

        {stage === "input" && (
          <form onSubmit={handleSubmit}>
            <label className="form-label">
              {t("mobileMoney.phoneLabel")}
            </label>
            <input
              className="form-control mb-2"
              placeholder={t("mobileMoney.phonePlaceholder")}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoFocus
            />
            {error && (
              <div
                className="mb-2 d-flex align-items-center gap-2"
                style={{ background: "var(--danger-soft)", color: "var(--danger)", padding: "8px 12px", borderRadius: "var(--radius-sm)", fontSize: 13 }}
              >
                <i className="bi bi-exclamation-circle" aria-hidden="true"></i>{error}
              </div>
            )}
            <button type="submit" className="btn btn-pepper btn-ripple w-100 mt-2">
              <i className="bi bi-phone me-2" aria-hidden="true"></i>{t("mobileMoney.sendPrompt")}
            </button>
          </form>
        )}

        {stage === "waiting" && (
          <div className="text-center py-3">
            <div className="spinner-border" style={{ color: "var(--pepper-dark)", width: 36, height: 36 }} role="status"></div>
            <p className="mt-3 mb-1" style={{ fontSize: 14, fontWeight: 600 }}>{t("mobileMoney.checkPhone")}</p>
            <p className="text-muted mb-0" style={{ fontSize: 13 }}>
              {t("mobileMoney.confirmPin", { type: amountLabel ? t("mobileMoney.payment") : t("mobileMoney.charge") })}
            </p>
          </div>
        )}

        {stage === "failed" && (
          <div className="text-center py-3">
            <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--danger-soft)", color: "var(--danger)" }}>
              <i className="bi bi-x-circle" aria-hidden="true"></i>
            </div>
            <p className="mt-2 mb-3" style={{ fontSize: 14 }}>
              {t("mobileMoney.failed")}
            </p>
            <button className="btn btn-pepper btn-ripple w-100" onClick={() => setStage("input")}>
              {t("mobileMoney.tryAgain")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
