import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getRecipeById, saveRecipe, getImageUrl } from "../services/api";
import heroBg from "../assets/backgrounds/stew-bowl.webp";

function Recieptdetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [selectedIngredient, setSelectedIngredient] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getRecipeById(id);
        setData(res);
      } catch (err) {
        console.log("API ERROR:", err);
      }
    };

    load();
  }, [id]);

  const handleSave = async () => {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    try {
      setSaving(true);
      await saveRecipe(id);
      setSaved(true);
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  if (!data) {
    return (
      <div>
        <div className="skeleton" style={{ height: 22, width: 140, marginBottom: 20 }} />
        <div className="skeleton" style={{ height: 260, borderRadius: 20, marginBottom: 24 }} />
        <div className="row mb-4">
          {[0, 1, 2].map((i) => (
            <div className="col-md-4 mb-3" key={i}>
              <div className="skeleton" style={{ height: 90, borderRadius: 16 }} />
            </div>
          ))}
        </div>
        <div className="skeleton" style={{ height: 160, borderRadius: 16 }} />
      </div>
    );
  }

  const { recipe, ingredients } = data;

  // Instructions may be one free-form block of text; break it into
  // readable numbered steps when the source text is already
  // newline / sentence separated, otherwise render as a single step.
  const rawSteps = (recipe?.instructions || "")
    .split(/\r?\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const steps = rawSteps.length > 1 ? rawSteps : rawSteps;

  const nutritionStats = [
    { icon: "bi-fire", label: t("recipeDetail.calories"), value: recipe?.calories ? t("home.calories", { count: recipe.calories }) : null },
    { icon: "bi-clock", label: t("recipeDetail.prepTime"), value: recipe?.preparation_time ? t("home.prepTime", { count: recipe.preparation_time }) : null },
    { icon: "bi-bar-chart", label: t("recipeDetail.difficulty"), value: recipe?.difficulty || null },
  ].filter((s) => s.value);

  return (
    <div>
      <Link
        to="/recipes"
        className="d-inline-flex align-items-center gap-1 mb-3"
        style={{ fontSize: 13.5, fontWeight: 600, color: "var(--muted)", textDecoration: "none" }}
      >
        <i className="bi bi-arrow-left" aria-hidden="true"></i>
        {t("recipeDetail.backToRecipes")}
      </Link>

      {/* HERO */}
      <div
        className="bg-photo mb-4 fade-in"
        style={{
          backgroundImage: `url(${recipe?.image ? getImageUrl(recipe.image) : heroBg})`,
          borderRadius: "var(--radius-lg)",
          padding: "56px 40px",
          minHeight: 300,
        }}
      >
        <span className="eyebrow" style={{ color: "var(--palmwine)", marginBottom: 10 }}>
          {recipe?.categories || t("recipeDetail.defaultCategory")}
        </span>
        <h1 style={{ color: "#fff", fontSize: 34, marginTop: 8, marginBottom: 0 }}>{recipe?.name}</h1>

        <div className="d-flex gap-4 flex-wrap mt-3" style={{ color: "rgba(255,255,255,0.85)", fontSize: 14.5 }}>
          {recipe?.calories && <span><i className="bi bi-fire me-1" aria-hidden="true"></i>{t("home.calories", { count: recipe.calories })}</span>}
          {recipe?.preparation_time && <span><i className="bi bi-clock me-1" aria-hidden="true"></i>{t("home.prepTime", { count: recipe.preparation_time })}</span>}
          {recipe?.difficulty && <span><i className="bi bi-bar-chart me-1" aria-hidden="true"></i>{recipe.difficulty}</span>}
        </div>

        <button
          className={`btn btn-ripple mt-4 ${saved ? "btn-cassava" : "btn-pepper"}`}
          disabled={saving || saved}
          onClick={handleSave}
        >
          <i className={`bi ${saved ? "bi-check-circle" : "bi-heart"} me-2`} aria-hidden="true"></i>
          {saved ? t("home.saved") : saving ? t("common.saving") : t("recipeDetail.saveThisRecipe")}
        </button>
      </div>

      {/* NUTRITION */}
      {nutritionStats.length > 0 && (
        <div className="row mb-4">
          {nutritionStats.map((s, i) => (
            <div className={`col-md-${12 / nutritionStats.length} mb-3 slide-up slide-up-${i + 1}`} key={s.label}>
              <div className="card-soft d-flex align-items-center gap-3 h-100" style={{ padding: 18 }}>
                <div className="icon-badge" style={{ background: "var(--pepper-soft)", flexShrink: 0 }}>
                  <i className={`bi ${s.icon}`} style={{ color: "var(--pepper-dark)", fontSize: 20 }} aria-hidden="true"></i>
                </div>
                <div>
                  <div style={{ fontSize: 12.5, color: "var(--muted)", fontWeight: 600 }}>{s.label}</div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: "var(--ink)" }}>{s.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* VIDEO */}
      {recipe?.youtube_id && (
        <div className="card-soft mb-4" style={{ padding: 0, overflow: "hidden" }}>
          <iframe
            width="100%"
            height="420"
            style={{ display: "block", border: "none" }}
            src={`https://www.youtube.com/embed/${recipe.youtube_id}`}
            title={t("recipeDetail.recipeVideoTitle")}
            allowFullScreen
          />
        </div>
      )}

      {/* PREPARATION STEPS */}
      <div className="mb-4">
        <h3 className="page-title mb-3" style={{ fontSize: 19 }}>{t("recipeDetail.prepStepsTitle")}</h3>

        {steps.length > 0 ? (
          <div className="d-flex flex-column gap-3">
            {steps.map((step, i) => (
              <div key={i} className={`card-soft d-flex gap-3 slide-up slide-up-${(i % 4) + 1}`} style={{ padding: 18 }}>
                <div
                  style={{
                    width: 32, height: 32, minWidth: 32, borderRadius: "50%", background: "var(--pepper-dark)",
                    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
                    fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 14,
                  }}
                >
                  {i + 1}
                </div>
                <p className="mb-0" style={{ whiteSpace: "pre-line", fontSize: 14.5 }}>{step}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="card-soft">
            <p className="text-muted mb-0" style={{ fontSize: 14 }}>{t("recipeDetail.noStepsListed")}</p>
          </div>
        )}
      </div>

      {/* INGREDIENTS */}
      <div className="card-soft mb-4">
        <h3 className="page-title" style={{ fontSize: 19 }}>{t("addRecipe.ingredients")}</h3>

        {ingredients?.length ? (
          <div className="row">
            {ingredients.map((i, index) => (
              <div key={index} className="col-md-3 col-6 mb-3">
                <div
                  className="ingredient-card card-hover text-center"
                  onClick={() => setSelectedIngredient(i)}
                  style={{ cursor: "pointer" }}
                >
                  <img
                    src={getImageUrl(i.image)}
                    onError={(e) => (e.target.src = "/fallback.png")}
                    className="ingredient-img"
                    alt={i.name}
                  />
                  <p className="fw-bold mb-0" style={{ fontSize: 14 }}>{i.name}</p>
                  <p className="text-muted mb-0" style={{ fontSize: 12.5 }}>{i.quantity} {i.unit}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted mb-0" style={{ fontSize: 14 }}>{t("recipeDetail.noIngredientsListed")}</p>
        )}
      </div>

      {/* INGREDIENT POPUP */}
      {selectedIngredient && (
        <div className="modal-overlay" onClick={() => setSelectedIngredient(null)}>
          <div className="modal-box fade-in" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontFamily: "var(--font-display)" }}>{selectedIngredient.name}</h3>

            <img src={getImageUrl(selectedIngredient.image)} className="modal-image" alt={selectedIngredient.name} />

            <p className="mb-1" style={{ fontWeight: 600, fontSize: 13.5 }}>{t("recipeDetail.benefit")}</p>
            <p className="text-muted">{selectedIngredient.benefits}</p>

            <button className="close-btn" onClick={() => setSelectedIngredient(null)}>
              {t("mobileMoney.close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Recieptdetail;
