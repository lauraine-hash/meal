import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getRecipes, saveRecipe, getImageUrl, IMAGE_PLACEHOLDER } from "../services/api";

function Home() {
  const { t } = useTranslation();

  const SECTIONS = [
    { key: "meal", label: t("home.sectionMeals"), accent: "pepper" },
    { key: "drink", label: t("home.sectionDrinks"), accent: "palmwine" },
    { key: "dessert", label: t("home.sectionDesserts"), accent: "cassava" },
  ];

  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [savingId, setSavingId] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem("token");

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const data = await getRecipes();
        setRecipes(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };

    loadRecipes();
  }, []);

  const handleSave = async (e, recipeId) => {
    e.stopPropagation();

    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    if (savingId === recipeId || savedIds.has(recipeId)) return;

    try {
      setSavingId(recipeId);
      await saveRecipe(recipeId);
      setSavedIds((prev) => new Set(prev).add(recipeId));
    } catch (error) {
      console.error("Error saving recipe:", error);
    } finally {
      setSavingId(null);
    }
  };

  const filtered = search
    ? recipes.filter((r) => r.name?.toLowerCase().includes(search.toLowerCase()))
    : recipes;

  const renderSkeletonCard = (i) => (
    <div className="col-md-4 mb-4" key={`skeleton-${i}`}>
      <div className="card-soft h-100" style={{ padding: 0, overflow: "hidden" }}>
        <div className="skeleton skeleton-img" />
        <div style={{ padding: 16 }}>
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-text" style={{ width: "45%", marginBottom: 14 }} />
          <div className="skeleton" style={{ height: 38, borderRadius: 999 }} />
        </div>
      </div>
    </div>
  );

  const renderCard = (r, i) => {
    const isSaved = savedIds.has(r.id);
    const isSaving = savingId === r.id;

    return (
      <div key={r.id} className={`col-md-4 mb-4 slide-up slide-up-${(i % 4) + 1}`}>
        <div
          className="card-soft card-hover h-100 recipe-card"
          style={{ padding: 0, overflow: "hidden", cursor: "pointer" }}
          onClick={() => navigate(`/recipe/${r.id}`)}
        >
          <div className="recipe-card__media">
            <img
              src={getImageUrl(r.image)}
              alt={r.name}
              className="recipe-card__img"
              onError={(e) => { e.target.onerror = null; e.target.src = IMAGE_PLACEHOLDER; }}
            />

            {r.difficulty && (
              <span className="badge-soft badge-soft--neutral" style={{ position: "absolute", top: 12, left: 12, background: "#fff" }}>
                {r.difficulty}
              </span>
            )}

            <button
              type="button"
              className="recipe-card__favorite"
              onClick={(e) => handleSave(e, r.id)}
              disabled={isSaving}
              aria-pressed={isSaved}
              aria-label={isSaved ? t("home.removeFromSaved") : t("home.saveRecipe")}
              title={isSaved ? t("home.saved") : isSaving ? t("home.saving") : t("home.saveRecipe")}
            >
              <i className={isSaved ? "bi bi-heart-fill" : "bi bi-heart"} aria-hidden="true"></i>
            </button>
          </div>

          <div style={{ padding: 16 }}>
            <h5 style={{ fontSize: 17, marginBottom: 8 }}>{r.name}</h5>
            <p className="text-muted mb-3 d-flex align-items-center gap-3" style={{ fontSize: 13.5 }}>
              {r.calories && (
                <span><i className="bi bi-fire me-1" aria-hidden="true"></i>{r.calories} kcal</span>
              )}
              {r.preparation_time && (
                <span><i className="bi bi-clock me-1" aria-hidden="true"></i>{r.preparation_time} min</span>
              )}
            </p>

            <button
              className="btn btn-pepper btn-ripple w-100"
              onClick={(e) => { e.stopPropagation(); navigate(`/recipe/${r.id}`); }}
            >
              {t("home.viewRecipe")}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <span className="eyebrow mb-2 d-block">{t("home.eyebrow")}</span>
          <h1 className="page-title mb-1">{t("home.title")}</h1>
          <p className="text-muted mb-0">{loading ? t("common.loading") : t("home.countAvailable", { count: recipes.length })}</p>
        </div>

        <div className="search-bar" style={{ maxWidth: 280, width: "100%" }}>
          <i className="bi bi-search search-bar__icon" aria-hidden="true"></i>
          <input
            type="text"
            className="form-control"
            placeholder={t("home.searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label={t("home.searchLabel")}
          />
        </div>
      </div>

      {loading ? (
        <div className="row">{[0, 1, 2, 3, 4, 5].map(renderSkeletonCard)}</div>
      ) : search ? (
        filtered.length === 0 ? (
          <p className="text-muted">{t("home.noMatch", { query: search })}</p>
        ) : (
          <div className="row">{filtered.map(renderCard)}</div>
        )
      ) : (
        SECTIONS.map((section) => {
          const items = recipes.filter((r) => r.category === section.key || r.categories === section.key);
          if (items.length === 0) return null;

          return (
            <div key={section.key} className="mb-5">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: `var(--${section.accent})` }} />
                <h2 style={{ fontSize: 19, fontFamily: "var(--font-display)", fontWeight: 700, margin: 0 }}>
                  {section.label}
                </h2>
              </div>
              <div className="row">{items.map(renderCard)}</div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default Home;
