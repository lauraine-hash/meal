import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getRecipes, getRestaurants, getImageUrl, IMAGE_PLACEHOLDER } from "../services/api";
import RestaurantCard from "../components/RestaurantCard";
import heroBg from "../assets/backgrounds/food-spread.webp";

const CATEGORIES = [
  { key: "meal", label: "Meals", icon: "bi-egg-fried", bg: "var(--pepper-soft)", color: "var(--pepper-dark)" },
  { key: "drink", label: "Drinks", icon: "bi-cup-straw", bg: "var(--palmwine-soft)", color: "#9a5c00" },
  { key: "dessert", label: "Desserts", icon: "bi-cake2", bg: "var(--cassava-soft)", color: "var(--cassava)" },
];

const HEALTHY_TIPS = [
  {
    icon: "bi-droplet-half",
    title: "Hydrate before you eat",
    text: "A glass of water 20 minutes before a meal helps you recognize real hunger versus thirst.",
  },
  {
    icon: "bi-basket2",
    title: "Fill half your plate with vegetables",
    text: "It's the simplest way to boost fibre and micronutrients without counting a single calorie.",
  },
  {
    icon: "bi-alarm",
    title: "Eat on a rhythm",
    text: "Consistent meal timing supports steadier energy and easier portion control throughout the day.",
  },
];

const TESTIMONIALS = [
  {
    name: "Amara K.",
    role: "Home cook",
    text: "The AI nutritionist actually gets my taste. I stopped scrolling for an hour just to decide what's for dinner.",
  },
  {
    name: "Daniel T.",
    role: "Busy parent",
    text: "Ordering from restaurants near me and saving recipes for the weekend live in the same app now — huge time saver.",
  },
  {
    name: "Priya S.",
    role: "Fitness coach",
    text: "I recommend Meal Labs to clients who want calorie-aware meals without the spreadsheet.",
  },
];

export default function Landing() {
  const user = JSON.parse(localStorage.getItem("user")) || null;
  const ownerCtaTo = user ? "/become-owner" : "/register";
  const aiCtaTo = user ? "/dashboard/ai" : "/login";
  const getStartedTo = user ? "/dashboard" : "/register";

  const [recipes, setRecipes] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loadingRecipes, setLoadingRecipes] = useState(true);
  const [loadingRestaurants, setLoadingRestaurants] = useState(true);
  const [counts, setCounts] = useState({ recipes: null, restaurants: null });

  useEffect(() => {
    getRecipes()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        setRecipes(list);
        setCounts((c) => ({ ...c, recipes: list.length }));
      })
      .catch(() => {})
      .finally(() => setLoadingRecipes(false));

    getRestaurants()
      .then((res) => {
        const data = Array.isArray(res) ? res : res?.data || [];
        setRestaurants(data);
        setCounts((c) => ({ ...c, restaurants: data.length }));
      })
      .catch(() => {})
      .finally(() => setLoadingRestaurants(false));
  }, []);

  return (
    <div>
      {/* HERO */}
      <section
        className="bg-photo"
        style={{ backgroundImage: `url(${heroBg})`, borderRadius: "var(--radius-lg)", padding: "76px 44px", marginBottom: 48 }}
      >
        <div style={{ maxWidth: 640, position: "relative", zIndex: 1 }}>
          <span className="eyebrow" style={{ color: "var(--palmwine)" }}>AI-powered recommendations</span>

          <h1 className="slide-up" style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.14, marginTop: 14, marginBottom: 18, color: "#fff" }}>
            Discover meals made just for you
          </h1>

          <p className="slide-up slide-up-1" style={{ fontSize: 17, color: "rgba(255,255,255,0.82)", marginBottom: 32, maxWidth: 520 }}>
            Our AI learns what you like and matches you with recipes and restaurants near you —
            so every meal decision feels effortless.
          </p>

          <div className="d-flex gap-3 flex-wrap slide-up slide-up-2">
            <Link to={getStartedTo} className="btn btn-pepper btn-ripple" style={{ padding: "13px 28px", fontSize: 15 }}>
              Get Started
            </Link>
            <Link
              to={aiCtaTo}
              className="btn btn-outline-soft"
              style={{ padding: "13px 28px", fontSize: 15, color: "#fff", borderColor: "rgba(255,255,255,0.35)" }}
            >
              <i className="bi bi-chat-dots me-2" aria-hidden="true"></i>Ask AI Nutritionist
            </Link>
          </div>
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="mb-5">
        <span className="eyebrow mb-2 d-block">Popular categories</span>
        <h2 style={{ fontSize: 24, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 24 }}>
          Find what you're craving
        </h2>

        <div className="row">
          {CATEGORIES.map((cat, i) => (
            <div className="col-6 col-md-4 mb-3" key={cat.key}>
              <Link
                to={`/recipes?category=${cat.key}`}
                className={`card-soft card-hover slide-up slide-up-${i + 1} d-flex flex-column align-items-center text-center`}
                style={{ textDecoration: "none", padding: "28px 16px" }}
              >
                <div className="icon-badge" style={{ background: cat.bg, marginBottom: 10 }}>
                  <i className={`bi ${cat.icon}`} style={{ color: cat.color, fontSize: 24 }} aria-hidden="true"></i>
                </div>
                <span style={{ color: "var(--ink)", fontWeight: 700, fontSize: 15 }}>{cat.label}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED RECIPES */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
          <div>
            <span className="eyebrow mb-2 d-block">Featured recipes</span>
            <h2 style={{ fontSize: 24, fontFamily: "var(--font-display)", fontWeight: 700, margin: 0 }}>
              Recipes people are cooking now
            </h2>
          </div>
          <Link to="/recipes" style={{ color: "var(--pepper-dark)", fontWeight: 600, fontSize: 14.5, textDecoration: "none" }}>
            View all recipes <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </Link>
        </div>

        <div className="row">
          {loadingRecipes
            ? [0, 1, 2].map((i) => (
                <div className="col-md-4 mb-4" key={i}>
                  <div className="card-soft" style={{ padding: 0, overflow: "hidden" }}>
                    <div className="skeleton skeleton-img" />
                    <div style={{ padding: 16 }}>
                      <div className="skeleton skeleton-title" />
                      <div className="skeleton skeleton-text" style={{ width: "40%" }} />
                    </div>
                  </div>
                </div>
              ))
            : recipes.slice(0, 3).map((r, i) => (
                <div className="col-md-4 mb-4" key={r.id}>
                  <Link
                    to={`/recipe/${r.id}`}
                    className={`card-soft card-hover slide-up slide-up-${i + 1} d-block h-100`}
                    style={{ textDecoration: "none", padding: 0, overflow: "hidden", position: "relative" }}
                  >
                    <div style={{ position: "relative" }}>
                      <img
                        src={getImageUrl(r.image)}
                        alt={r.name}
                        style={{ width: "100%", height: 190, objectFit: "cover" }}
                        onError={(e) => { e.target.onerror = null; e.target.src = IMAGE_PLACEHOLDER; }}
                      />
                      {r.difficulty && (
                        <span className="badge-soft badge-soft--neutral" style={{ position: "absolute", top: 12, left: 12, background: "#fff" }}>
                          {r.difficulty}
                        </span>
                      )}
                      <span
                        className="site-navbar__icon-btn"
                        style={{ position: "absolute", top: 8, right: 8, background: "rgba(255,255,255,0.9)", width: 34, height: 34, fontSize: 15 }}
                        aria-hidden="true"
                      >
                        <i className="bi bi-heart"></i>
                      </span>
                    </div>
                    <div style={{ padding: 16 }}>
                      <h5 style={{ fontSize: 16.5, color: "var(--ink)", marginBottom: 6 }}>{r.name}</h5>
                      <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>
                        {r.calories ? `${r.calories} kcal` : ""}
                        {r.calories && r.preparation_time ? " · " : ""}
                        {r.preparation_time ? `${r.preparation_time} min` : ""}
                      </p>
                    </div>
                  </Link>
                </div>
              ))}
          {!loadingRecipes && recipes.length === 0 && (
            <p className="text-muted">No recipes to show yet — check back soon.</p>
          )}
        </div>
      </section>

      {/* NEARBY RESTAURANTS */}
      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-3">
          <div>
            <span className="eyebrow mb-2 d-block">Nearby restaurants</span>
            <h2 style={{ fontSize: 24, fontFamily: "var(--font-display)", fontWeight: 700, margin: 0 }}>
              Order from kitchens around you
            </h2>
          </div>
          <Link to="/restaurants" style={{ color: "var(--pepper-dark)", fontWeight: 600, fontSize: 14.5, textDecoration: "none" }}>
            View all restaurants <i className="bi bi-arrow-right" aria-hidden="true"></i>
          </Link>
        </div>

        <div className="row">
          {loadingRestaurants
            ? [0, 1, 2].map((i) => (
                <div className="col-md-4 mb-4" key={i}>
                  <div className="card-soft" style={{ padding: 0, overflow: "hidden" }}>
                    <div className="skeleton skeleton-img" />
                    <div style={{ padding: 16 }}>
                      <div className="skeleton skeleton-title" />
                      <div className="skeleton skeleton-text" style={{ width: "60%" }} />
                    </div>
                  </div>
                </div>
              ))
            : restaurants.slice(0, 3).map((r, i) => (
                <div className={`col-md-4 mb-4 slide-up slide-up-${i + 1}`} key={r.id}>
                  <RestaurantCard restaurant={r} />
                </div>
              ))}
          {!loadingRestaurants && restaurants.length === 0 && (
            <p className="text-muted">No restaurants on the platform yet — check back soon.</p>
          )}
        </div>
      </section>

      {/* HEALTHY TIPS */}
      <section className="mb-5">
        <span className="eyebrow mb-2 d-block">Healthy tips</span>
        <h2 style={{ fontSize: 24, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 24 }}>
          Small habits, better meals
        </h2>

        <div className="row">
          {HEALTHY_TIPS.map((tip, i) => (
            <div className="col-md-4 mb-3" key={tip.title}>
              <div className={`card-soft card-hover h-100 slide-up slide-up-${i + 1}`}>
                <div className="icon-badge" style={{ background: "var(--cassava-soft)" }}>
                  <i className={`bi ${tip.icon}`} style={{ color: "var(--cassava)", fontSize: 22 }} aria-hidden="true"></i>
                </div>
                <h4 style={{ fontSize: 17, marginBottom: 8 }}>{tip.title}</h4>
                <p className="text-muted mb-0" style={{ fontSize: 14 }}>{tip.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="mb-5">
        <span className="eyebrow mb-2 d-block">Loved by home cooks</span>
        <h2 style={{ fontSize: 24, fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 24 }}>
          What people are saying
        </h2>

        <div className="row">
          {TESTIMONIALS.map((t, i) => (
            <div className="col-md-4 mb-3" key={t.name}>
              <div className={`card-soft h-100 slide-up slide-up-${i + 1}`}>
                <div style={{ color: "var(--palmwine)", fontSize: 15, marginBottom: 10 }}>
                  <i className="bi bi-star-fill" aria-hidden="true"></i>{" "}
                  <i className="bi bi-star-fill" aria-hidden="true"></i>{" "}
                  <i className="bi bi-star-fill" aria-hidden="true"></i>{" "}
                  <i className="bi bi-star-fill" aria-hidden="true"></i>{" "}
                  <i className="bi bi-star-fill" aria-hidden="true"></i>
                </div>
                <p style={{ fontSize: 14.5, color: "var(--ink)", marginBottom: 16 }}>&ldquo;{t.text}&rdquo;</p>
                <div className="d-flex align-items-center gap-2">
                  <div
                    style={{
                      width: 36, height: 36, borderRadius: "50%", background: "var(--pepper-soft)",
                      color: "var(--pepper-dark)", display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13,
                    }}
                  >
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13.5 }}>{t.name}</div>
                    <div style={{ color: "var(--muted)", fontSize: 12.5 }}>{t.role}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* STATISTICS */}
      <section className="mb-5">
        <div className="stat-strip">
          <div className="stat-strip__item">
            <div className="stat-strip__value">{counts.recipes ?? "—"}</div>
            <div className="stat-strip__label">recipes to discover</div>
          </div>
          <div className="stat-strip__item">
            <div className="stat-strip__value">{counts.restaurants ?? "—"}</div>
            <div className="stat-strip__label">restaurants on the platform</div>
          </div>
          <div className="stat-strip__item">
            <div className="stat-strip__value">25km</div>
            <div className="stat-strip__label">nearby search radius</div>
          </div>
          <div className="stat-strip__item">
            <div className="stat-strip__value">Free</div>
            <div className="stat-strip__label">to browse and save recipes</div>
          </div>
        </div>
      </section>

      {/* OWNER CTA */}
      <section className="mb-5">
        <div
          className="card-soft d-flex justify-content-between align-items-center flex-wrap gap-3"
          style={{ background: "var(--aubergine)", color: "#fff", border: "none" }}
        >
          <div>
            <h4 style={{ color: "#fff", fontSize: 19, marginBottom: 6 }}>Own a restaurant?</h4>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14, marginBottom: 0 }}>
              Register your kitchen, manage your menu, and start taking orders once approved.
            </p>
          </div>
          <Link to={ownerCtaTo} className="btn btn-pepper btn-ripple" style={{ padding: "12px 24px", fontSize: 14.5 }}>
            Get started
          </Link>
        </div>
      </section>
    </div>
  );
}
