import { useTranslation } from "react-i18next";

// Simple EN/FR toggle. Persists to localStorage via the i18next-browser-languagedetector
// config in src/i18n/index.js, so the choice survives page reloads.
const LanguageSwitcher = ({ className = "" }) => {
  const { i18n } = useTranslation();

  const setLang = (lng) => {
    i18n.changeLanguage(lng);
  };

  const current = i18n.language?.startsWith("fr") ? "fr" : "en";

  return (
    <div
      className={`d-flex align-items-center ${className}`}
      role="group"
      aria-label="Language switcher"
      style={{ gap: 2 }}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        className="btn btn-outline-soft btn-sm"
        style={{
          padding: "4px 10px",
          fontSize: 12.5,
          fontWeight: current === "en" ? 700 : 500,
          opacity: current === "en" ? 1 : 0.6,
        }}
        aria-pressed={current === "en"}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("fr")}
        className="btn btn-outline-soft btn-sm"
        style={{
          padding: "4px 10px",
          fontSize: 12.5,
          fontWeight: current === "fr" ? 700 : 500,
          opacity: current === "fr" ? 1 : 0.6,
        }}
        aria-pressed={current === "fr"}
      >
        FR
      </button>
    </div>
  );
};

export default LanguageSwitcher;
