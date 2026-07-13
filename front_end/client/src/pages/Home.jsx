import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { getRecipes, getRecipeCountries, saveRecipe, getImageUrl, IMAGE_PLACEHOLDER } from "../services/api";

function Home() {
  const { t } = useTranslation();

  const SECTIONS = [
    { key: "meal", label: t("home.sectionMeals"), accent: "pepper" },
    { key: "drink", label: t("home.sectionDrinks"), accent: "palmwine" },
    { key: "dessert", label: t("home.sectionDesserts"), accent: "cassava" },
  ];

  const [recipes, setRecipes] = useState([]);
  const [search, setSearch] = useState("");
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState("all");
  const [savingId, setSavingId] = useState(null);
  const [savedIds, setSavedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const isLoggedIn = !!localStorage.getItem("token");

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        const [data, countryData] = await Promise.all([getRecipes(), getRecipeCountries()]);
        setRecipes(data);
        setCountries(Array.isArray(countryData) ? countryData : []);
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

  const filtered = recipes.filter((r) => {
    const matchSearch = search ? r.name?.toLowerCase().includes(search.toLowerCase()) : true;
    const recipeCountry = r.country || "International";
    const matchCountry = selectedCountry === "all" ? true : recipeCountry === selectedCountry;
    return matchSearch && matchCountry;
  });

  const groupedByCountry = filtered.reduce((acc, recipe) => {
    const country = recipe.country || "International";
    if (!acc[country]) acc[country] = [];
    acc[country].push(recipe);
    return acc;
  }, {});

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
                <span><i className="bi bi-fire me-1" aria-hidden="true"></i>{t("home.calories", { count: r.calories })}</span>
              )}
              {r.preparation_time && (
                <span><i className="bi bi-clock me-1" aria-hidden="true"></i>{t("home.prepTime", { count: r.preparation_time })}</span>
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

        <div style={{ minWidth: 220 }}>
          <label className="form-label mb-1" style={{ fontSize: 12.5 }}>{t("home.countryFilterLabel", "Country")}</label>
          <select
            className="form-select"
            value={selectedCountry}
            onChange={(e) => setSelectedCountry(e.target.value)}
          >
            <option value="all">{t("home.countryFilterAll", "All countries")}</option>
            {countries.map((c) => (
              <option key={c.country} value={c.country}>
                {c.country} ({c.total})
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="row">{[0, 1, 2, 3, 4, 5].map(renderSkeletonCard)}</div>
      ) : search || selectedCountry !== "all" ? (
        filtered.length === 0 ? (
          <p className="text-muted">
            {search
              ? t("home.noMatch", { query: search })
              : t("home.noCountryMatch", "No recipes found for this country.")}
          </p>
        ) : (
          <>
            {Object.entries(groupedByCountry).map(([country, items]) => (
              <div key={country} className="mb-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span className="badge-soft badge-soft--neutral" style={{ background: "#fff" }}>{country}</span>
                  <small className="text-muted">{items.length}</small>
                </div>
                <div className="row">{items.map(renderCard)}</div>
              </div>
            ))}
          </>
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
