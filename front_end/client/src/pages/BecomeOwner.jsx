import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { requestOwner } from "../services/api";
import {
  ADMIN_WHATSAPP_NUMBER,
  buildWhatsAppLink,
  ownerRequestCustomerMessage,
} from "../services/whatsapp";

export default function BecomeOwner() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const user = JSON.parse(localStorage.getItem("user")) || null;

  const [form, setForm] = useState({
    restaurant_name: "",
    phone: "",
    description: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setResult(null);

    try {
      await requestOwner(form);
      const whatsappLink = buildWhatsAppLink(
        ADMIN_WHATSAPP_NUMBER,
        ownerRequestCustomerMessage({
          username: user?.username,
          restaurantName: form.restaurant_name,
          phone: form.phone,
        })
      );
      setResult({
        type: "success",
        text: t("ownerRequest.success"),
        whatsappLink,
      });
      setForm({ restaurant_name: "", phone: "", description: "" });
    } catch (error) {
      console.error(error);
      setResult({
        type: "error",
        text: error?.response?.data?.message || t("ownerRequest.error"),
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Already an owner or admin - nothing to request
  if (user?.role === "owner" || user?.role === "admin") {
    return (
      <div className="card-soft text-center fade-in" style={{ maxWidth: 480, margin: "60px auto" }}>
        <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--cassava-soft)", color: "var(--cassava)" }}>
          <i className="bi bi-check-circle" aria-hidden="true"></i>
        </div>
        <p className="mb-0">
          {user.role === "owner"
            ? t("ownerRequest.alreadyOwner")
            : t("ownerRequest.alreadyAdmin")}
        </p>
      </div>
    );
  }

  return (
    <div className="d-flex justify-content-center fade-in" style={{ padding: "40px 16px" }}>
      <div className="card-soft" style={{ maxWidth: 480, width: "100%" }}>
        <div className="text-center mb-4">
          <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--pepper-soft)", color: "var(--pepper-dark)" }}>
            <i className="bi bi-shop" aria-hidden="true"></i>
          </div>
          <h2 className="page-title mb-1" style={{ marginBottom: 4 }}>{t("ownerRequest.title")}</h2>
          <p className="text-muted" style={{ fontSize: 14 }}>
            {t("ownerRequest.subtitle")}
          </p>
          <a
            href={buildWhatsAppLink(
              ADMIN_WHATSAPP_NUMBER,
              ownerRequestCustomerMessage({
                username: user?.username,
                restaurantName: form.restaurant_name || t("ownerRequest.defaultRestaurantName"),
                phone: form.phone || "—",
              })
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="d-inline-flex align-items-center gap-1"
            style={{ fontSize: 13, color: "var(--cassava)", fontWeight: 600, textDecoration: "none" }}
          >
            <i className="bi bi-whatsapp" aria-hidden="true"></i>
            {t("ownerRequest.whatsappPrompt")}
          </a>
        </div>

        {result && (
          <div
            className="mb-3"
            style={{
              background: result.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
              color: result.type === "success" ? "var(--cassava)" : "var(--danger)",
              padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
            }}
          >
            <p className="mb-0 d-flex align-items-center gap-2">
              <i className={`bi ${result.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-circle"}`} aria-hidden="true"></i>
              {result.text}
            </p>
            {result.whatsappLink && (
              <a
                href={result.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-cassava btn-ripple mt-2 d-inline-flex align-items-center gap-2"
                style={{ textDecoration: "none" }}
              >
                <i className="bi bi-whatsapp" aria-hidden="true"></i>
                {t("ownerRequest.whatsappButton")}
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="form-label">{t("ownerRequest.restaurantName")}</label>
          <input
            className="form-control mb-3"
            name="restaurant_name"
            placeholder={t("ownerRequest.restaurantNamePlaceholder")}
            value={form.restaurant_name}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label className="form-label">{t("forms.phone")}</label>
          <input
            className="form-control mb-1"
            name="phone"
            placeholder={t("forms.phonePlaceholder")}
            value={form.phone}
            onChange={handleChange}
            required
          />
          <p className="text-muted mb-3" style={{ fontSize: 12 }}>{t("ownerRequest.phoneHint")}</p>

          <label className="form-label">{t("ownerRequest.description")}</label>
          <textarea
            className="form-control mb-1"
            name="description"
            placeholder={t("ownerRequest.descriptionPlaceholder")}
            rows={4}
            value={form.description}
            onChange={handleChange}
            maxLength={1000}
          />
          <p className="text-muted mb-4" style={{ fontSize: 12, textAlign: "right" }}>{form.description.length}/1000</p>

          <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "11px 0" }}>
            {submitting ? t("ownerRequest.submitting") : t("ownerRequest.submit")}
          </button>
        </form>
      </div>
    </div>
  );
}
