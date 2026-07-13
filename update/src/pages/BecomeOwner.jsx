import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { requestOwner } from "../services/api";
import {
  ADMIN_WHATSAPP_NUMBER,
  buildWhatsAppLink,
  ownerRequestCustomerMessage,
} from "../services/whatsapp";

export default function BecomeOwner() {
  const navigate = useNavigate();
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
        text: "Request sent! An admin will review it and reach out to discuss before granting owner access.",
        whatsappLink,
      });
      setForm({ restaurant_name: "", phone: "", description: "" });
    } catch (error) {
      console.error(error);
      setResult({
        type: "error",
        text: error?.response?.data?.message || "Failed to submit request. Please try again.",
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
            ? "You're already a restaurant owner. Head to your Owner Dashboard."
            : "You're an admin — owner requests are reviewed from your Admin Dashboard."}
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
          <h2 className="page-title mb-1" style={{ marginBottom: 4 }}>Become a Restaurant Owner</h2>
          <p className="text-muted" style={{ fontSize: 14 }}>
            Tell us about your restaurant. An admin will review your request and
            reach out to discuss before granting you owner access.
          </p>
          <a
            href={buildWhatsAppLink(
              ADMIN_WHATSAPP_NUMBER,
              ownerRequestCustomerMessage({
                username: user?.username,
                restaurantName: form.restaurant_name || "my restaurant",
                phone: form.phone || "—",
              })
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="d-inline-flex align-items-center gap-1"
            style={{ fontSize: 13, color: "var(--cassava)", fontWeight: 600, textDecoration: "none" }}
          >
            <i className="bi bi-whatsapp" aria-hidden="true"></i>
            Prefer WhatsApp? Message the admin directly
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
                Chat with the admin on WhatsApp
              </a>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label className="form-label">Restaurant name</label>
          <input
            className="form-control mb-3"
            name="restaurant_name"
            placeholder="e.g. Chez Maman Bafoussam"
            value={form.restaurant_name}
            onChange={handleChange}
            maxLength={150}
            required
          />

          <label className="form-label">Phone</label>
          <input
            className="form-control mb-1"
            name="phone"
            placeholder="e.g. 6XX XXX XXX"
            value={form.phone}
            onChange={handleChange}
            required
          />
          <p className="text-muted mb-3" style={{ fontSize: 12 }}>A number where we (or the admin) can reach you to discuss your request.</p>

          <label className="form-label">Tell us about your restaurant</label>
          <textarea
            className="form-control mb-1"
            name="description"
            placeholder="What kind of food do you serve, where are you located, how long have you been running..."
            rows={4}
            value={form.description}
            onChange={handleChange}
            maxLength={1000}
          />
          <p className="text-muted mb-4" style={{ fontSize: 12, textAlign: "right" }}>{form.description.length}/1000</p>

          <button className="btn btn-pepper btn-ripple w-100" type="submit" disabled={submitting} style={{ padding: "11px 0" }}>
            {submitting ? "Submitting..." : "Submit request"}
          </button>
        </form>
      </div>
    </div>
  );
}
