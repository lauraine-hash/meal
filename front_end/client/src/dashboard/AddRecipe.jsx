import { useState } from "react";
import { useTranslation } from "react-i18next";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import API from "../services/api";
import { extractYouTubeId } from "../utils/youtube";

const AddRecipe = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: "",
    description: "",
    ingredients: "",
    instructions: "",
    image: "",
    youtube_url: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage(null);

    try {
      await API.post("/recipe-request", form);

      setMessage({ type: "success", text: t("addRecipe.success") });

      setForm({
        name: "",
        description: "",
        ingredients: "",
        instructions: "",
        image: "",
        youtube_url: "",
      });
    } catch (error) {
      console.error(error);
      setMessage({ type: "error", text: t("addRecipe.error") });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container p-4 fade-in" style={{ maxWidth: 640 }}>
          <span className="eyebrow mb-2 d-block">{t("addRecipe.eyebrow")}</span>
          <h2 className="page-title mb-1">{t("addRecipe.title")}</h2>
          <p className="text-muted mb-4">{t("addRecipe.subtitle")}</p>

          {message && (
            <div
              className="mb-3 d-flex align-items-center gap-2"
              style={{
                padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
                background: message.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
                color: message.type === "success" ? "var(--cassava)" : "var(--danger)",
              }}
            >
              <i className={`bi ${message.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-circle"}`} aria-hidden="true"></i>
              {message.text}
            </div>
          )}

          <form onSubmit={handleSubmit} className="card-soft">
            <label className="form-label">{t("addRecipe.name")}</label>
            <input
              className="form-control mb-3"
              placeholder={t("addRecipe.namePlaceholder")}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />

            <label className="form-label">{t("forms.description")}</label>
            <textarea
              className="form-control mb-3"
              placeholder={t("addRecipe.descriptionPlaceholder")}
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <label className="form-label">{t("addRecipe.ingredients")}</label>
            <textarea
              className="form-control mb-3"
              placeholder={t("addRecipe.ingredientsPlaceholder")}
              rows={4}
              value={form.ingredients}
              onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
            />

            <label className="form-label">{t("addRecipe.instructions")}</label>
            <textarea
              className="form-control mb-3"
              placeholder={t("addRecipe.instructionsPlaceholder")}
              rows={5}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            />

            <label className="form-label">{t("addRecipe.imageUrl")}</label>
            <input
              className="form-control mb-2"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />

            {form.image && (
              <img
                src={form.image}
                alt={t("addRecipe.previewAlt")}
                className="mb-3"
                style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            )}

            <label className="form-label">
              {t("addRecipe.youtubeUrl")} <span className="text-muted" style={{ fontWeight: 400 }}>({t("addRecipe.optional")})</span>
            </label>
            <input
              className="form-control mb-2"
              placeholder="https://www.youtube.com/watch?v=..."
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            />
            <p className="text-muted mb-2" style={{ fontSize: 12.5 }}>
              {t("addRecipe.youtubeHint")}
            </p>

            {(() => {
              const videoId = extractYouTubeId(form.youtube_url);
              return videoId ? (
                <div className="mb-3" style={{ position: "relative", paddingTop: "56.25%", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title={t("addRecipe.videoPreview")}
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                    allowFullScreen
                  />
                </div>
              ) : (
                form.youtube_url && (
                  <p className="mb-3" style={{ fontSize: 12.5, color: "var(--danger)" }}>
                    <i className="bi bi-exclamation-circle me-1"></i>
                    {t("addRecipe.invalidYoutube")}
                  </p>
                )
              );
            })()}

            <button className="btn btn-pepper btn-ripple w-100 mt-2" disabled={submitting}>
              {submitting ? t("addRecipe.submitting") : t("addRecipe.submit")}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddRecipe;
