import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { getCampayStatus, setCampayCredentials } from "../services/api";

// Lets a restaurant owner connect their OWN CamPay account, so customer
// payments for their restaurant land directly with them (never pooled
// with the platform or other restaurants). Until this is done, checkout
// is blocked for their restaurant (see paymentController.createOrderCheckout) -
// except in simulation mode, where any input here works since nothing
// real is being verified.
export default function PaymentSetup({ restaurantId }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!restaurantId) return;

    getCampayStatus(restaurantId)
      .then((res) => setStatus(res?.data || null))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [restaurantId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const res = await setCampayCredentials(restaurantId, { username, password });
      setMessage({ type: "success", text: res?.message || t("paymentSetup.saved") });
      setStatus((prev) => ({ ...prev, configured: true, username }));
      setPassword("");
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: error?.response?.data?.message || t("paymentSetup.saveError"),
      });
    } finally {
      setSaving(false);
    }
  };

  if (!restaurantId) return null;
  if (loading) return <div className="card-soft mb-4"><p className="text-muted mb-0">{t("paymentSetup.loading")}</p></div>;

  return (
    <div className="card-soft mb-4">
      <h3 className="mb-1" style={{ fontSize: 18 }}>{t("paymentSetup.title")}</h3>
      <p className="text-muted mb-3" style={{ fontSize: 13.5 }}>
        {t("paymentSetup.subtitleBefore")}<strong> {t("paymentSetup.subtitleHighlight")}</strong>{t("paymentSetup.subtitleAfter")}
      </p>

      {status?.isSimulated && (
        <div
          className="mb-3"
          style={{
            padding: "8px 12px", borderRadius: 8, fontSize: 12.5,
            background: "var(--palmwine-soft)", color: "var(--ink)",
          }}
        >
          <i className="bi bi-flask me-1"></i>
          {t("paymentSetup.simulation")}
        </div>
      )}

      {status?.configured ? (
        <div
          className="mb-3 d-flex align-items-center gap-2"
          style={{ padding: "10px 14px", borderRadius: 10, background: "var(--cassava-soft)", color: "var(--cassava)", fontSize: 14 }}
        >
          <i className="bi bi-check-circle"></i>
          {t("paymentSetup.connectedAs", { username: status.username })}
        </div>
      ) : (
        <div
          className="mb-3"
          style={{ padding: "10px 14px", borderRadius: 10, background: "var(--pepper-soft)", color: "var(--pepper)", fontSize: 14 }}
        >
          <i className="bi bi-exclamation-triangle me-2"></i>
          {t("paymentSetup.notConnected")}
        </div>
      )}

      {message && (
        <div
          className="mb-3"
          style={{
            padding: "8px 12px", borderRadius: 8, fontSize: 13,
            background: message.type === "success" ? "var(--cassava-soft)" : "var(--pepper-soft)",
            color: message.type === "success" ? "var(--cassava)" : "var(--pepper)",
          }}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="mb-2">
          <label className="form-label" style={{ fontSize: 13, fontWeight: 600 }}>{t("paymentSetup.username")}</label>
          <input
            className="form-control"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder={status?.username || t("paymentSetup.usernamePlaceholder")}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label" style={{ fontSize: 13, fontWeight: 600 }}>{t("paymentSetup.password")}</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("paymentSetup.passwordPlaceholder")}
            required
          />
        </div>
        <button className="btn-cassava" disabled={saving}>
          {saving ? t("common.saving") : status?.configured ? t("paymentSetup.updateCredentials") : t("paymentSetup.connect")}
        </button>
      </form>

      <p className="text-muted mt-3 mb-0" style={{ fontSize: 12 }}>
        {t("paymentSetup.noAccountBefore")}{" "}
        <a href="https://www.campay.net" target="_blank" rel="noopener noreferrer">campay.net</a>{" "}
        {t("paymentSetup.noAccountAfter")}
      </p>
    </div>
  );
}
