import { useState } from "react";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import API from "../services/api";
import { extractYouTubeId } from "../utils/youtube";

const AddRecipe = () => {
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

      setMessage({ type: "success", text: "Recipe submitted! Check your email — we've sent a thank-you note, and our team will review it shortly." });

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
      setMessage({ type: "error", text: "Couldn't submit your recipe. Please try again." });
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
          <span className="eyebrow mb-2 d-block">Share a recipe</span>
          <h2 className="page-title mb-1">Submit a recipe</h2>
          <p className="text-muted mb-4">Send us a recipe you love — once approved, it'll appear for everyone to discover.</p>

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
            <label className="form-label">Recipe name</label>
            <input
              className="form-control mb-3"
              placeholder="e.g. Grilled plantain with peanut sauce"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />

            <label className="form-label">Description</label>
            <textarea
              className="form-control mb-3"
              placeholder="A short, appetizing description"
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <label className="form-label">Ingredients</label>
            <textarea
              className="form-control mb-3"
              placeholder="One ingredient per line"
              rows={4}
              value={form.ingredients}
              onChange={(e) => setForm({ ...form, ingredients: e.target.value })}
            />

            <label className="form-label">Instructions</label>
            <textarea
              className="form-control mb-3"
              placeholder="Step-by-step preparation"
              rows={5}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            />

            <label className="form-label">Image URL</label>
            <input
              className="form-control mb-2"
              placeholder="https://..."
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
            />

            {form.image && (
              <img
                src={form.image}
                alt="Recipe preview"
                className="mb-3"
                style={{ width: "100%", maxHeight: 200, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                onError={(e) => { e.target.style.display = "none"; }}
              />
            )}

            <label className="form-label">
              YouTube video URL <span className="text-muted" style={{ fontWeight: 400 }}>(optional)</span>
            </label>
            <input
              className="form-control mb-2"
              placeholder="https://www.youtube.com/watch?v=..."
              value={form.youtube_url}
              onChange={(e) => setForm({ ...form, youtube_url: e.target.value })}
            />
            <p className="text-muted mb-2" style={{ fontSize: 12.5 }}>
              Got a cooking video for this recipe? Paste the link and it'll play right on the recipe page once approved.
            </p>

            {(() => {
              const videoId = extractYouTubeId(form.youtube_url);
              return videoId ? (
                <div className="mb-3" style={{ position: "relative", paddingTop: "56.25%", borderRadius: "var(--radius-sm)", overflow: "hidden" }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}`}
                    title="Video preview"
                    style={{ position: "absolute", inset: 0, width: "100%", height: "100%", border: 0 }}
                    allowFullScreen
                  />
                </div>
              ) : (
                form.youtube_url && (
                  <p className="mb-3" style={{ fontSize: 12.5, color: "var(--danger)" }}>
                    <i className="bi bi-exclamation-circle me-1"></i>
                    Doesn't look like a valid YouTube link yet.
                  </p>
                )
              );
            })()}

            <button className="btn btn-pepper btn-ripple w-100 mt-2" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit recipe"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddRecipe;
