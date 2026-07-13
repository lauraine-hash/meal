import { useTranslation } from "react-i18next";

// Simple EN/FR toggle. Persists to localStorage via the i18next-browser-languagedetector
// config in src/i18n/index.js, so the choice survives page reloads.
const LanguageSwitcher = ({ className = "" }) => {
  const { i18n, t } = useTranslation();

  const setLang = (lng) => {
    i18n.changeLanguage(lng);
  };

  const current = i18n.language?.startsWith("fr")
    ? "fr"
    : "en";

  const options = ["en", "fr"];

  return (
    <div
      className={`d-flex align-items-center ${className}`}
      role="group"
      aria-label={t("common.languageSwitcher")}
      style={{ gap: 2 }}
    >
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => setLang(opt)}
          className="btn btn-outline-soft btn-sm"
          style={{
            padding: "4px 10px",
            fontSize: 12.5,
            fontWeight: current === opt ? 700 : 500,
            opacity: current === opt ? 1 : 0.6,
          }}
          aria-pressed={current === opt}
        >
          {opt.toUpperCase()}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;
