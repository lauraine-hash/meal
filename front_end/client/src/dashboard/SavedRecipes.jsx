import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import { getSavedRecipes, unsaveRecipe, getImageUrl } from "../services/api";

const SavedRecipes = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSavedRecipes = useCallback(async () => {
    try {
      const res = await getSavedRecipes();
      // getSavedRecipes() resolves to { success, data: [...] }
      const data = res?.data || [];
      setRecipes(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading saved recipes:", error);
      setRecipes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedRecipes();
  }, [loadSavedRecipes]);

  const handleRemove = async (recipeId) => {
    try {
      await unsaveRecipe(recipeId);
      setRecipes((prev) => prev.filter((r) => r.id !== recipeId));
    } catch (error) {
      console.error("Error removing saved recipe:", error);
    }
  };

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container-fluid p-4">
          <span className="eyebrow mb-2 d-block">{t("savedRecipesPage.eyebrow")}</span>
          <h2 className="page-title mb-4">{t("savedRecipesPage.title")}</h2>

          {loading ? (
            <div className="row">
              {[0, 1, 2].map((i) => (
                <div className="col-md-4 mb-3" key={i}>
                  <div className="card-soft h-100" style={{ padding: 0, overflow: "hidden" }}>
                    <div className="skeleton skeleton-img" />
                    <div style={{ padding: 16 }}>
                      <div className="skeleton skeleton-title" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : recipes.length === 0 ? (
            <div className="card-soft text-center" style={{ padding: 40 }}>
              <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--pepper-soft)", color: "var(--pepper-dark)" }}>
                <i className="bi bi-heart" aria-hidden="true"></i>
              </div>
              <h5 className="mt-2 mb-1">{t("savedRecipesPage.emptyTitle")}</h5>
              <p className="text-muted mb-3">{t("savedRecipesPage.emptyText")}</p>
              <button className="btn btn-pepper btn-ripple" onClick={() => navigate("/dashboard/recipes")}>
                {t("dashboardView.quickRecipes")}
              </button>
            </div>
          ) : (
            <div className="row fade-in">
              {recipes.map((recipe, i) => (
                <div key={recipe.id} className={`col-md-4 mb-4 slide-up slide-up-${(i % 4) + 1}`}>
                  <div className="card-soft card-hover h-100" style={{ padding: 0, overflow: "hidden" }}>
                    {recipe.image && (
                      <img
                        src={getImageUrl(recipe.image)}
                        alt={recipe.name}
                        style={{ width: "100%", height: 180, objectFit: "cover" }}
                        onError={(e) => { e.target.src = "/fallback.png"; }}
                      />
                    )}
                    <div style={{ padding: 16 }}>
                      <h5 style={{ fontSize: 16.5, marginBottom: 8 }}>{recipe.name}</h5>

                      {recipe.categories && (
                        <span className="badge-soft badge-soft--open mb-3">{recipe.categories}</span>
                      )}

                      <div className="d-flex gap-2 mt-2">
                        <button
                          className="btn btn-pepper btn-ripple flex-grow-1"
                          onClick={() => navigate(`/recipe/${recipe.id}`)}
                        >
                          {t("savedRecipesPage.view")}
                        </button>
                        <button
                          className="site-navbar__icon-btn"
                          style={{ color: "var(--danger)" }}
                          onClick={() => handleRemove(recipe.id)}
                          aria-label={t("savedRecipesPage.removeLabel", { name: recipe.name })}
                          title={t("common.remove")}
                        >
                          <i className="bi bi-trash3" aria-hidden="true"></i>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SavedRecipes;
