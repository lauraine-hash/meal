import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import {
  getProfile,
  updateProfile,
  getReminderPreferences,
  updateReminderPreferences,
} from "../services/api";

// MySQL TIME columns come back as "HH:MM:SS" - <input type="time"> needs "HH:MM"
const toInputTime = (t) => (t ? t.slice(0, 5) : "");

const Profile = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    preferred_language: "en",
    location_country: "",
    location_region: "",
    location_city: "",
    age: "",
    gender: "",
    height_cm: "",
    weight_kg: "",
    activity_level: "",
    diet_type: "",
    allergies: "",
    intolerances: "",
    medical_conditions: "",
    deficiencies: "",
    nutrition_goal: "",
    budget_level: "",
    food_preferences: "",
    disliked_foods: "",
    recommendation_notifications_enabled: true,
    email_notifications_enabled: true,
  });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState(null);

  const [reminders, setReminders] = useState({
    enabled: false,
    breakfast_time: "",
    lunch_time: "",
    dinner_time: "",
  });
  const [savingReminders, setSavingReminders] = useState(false);
  const [reminderMessage, setReminderMessage] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        setForm({
          username: data.username || "",
          email: data.email || "",
          phone: data.phone || "",
          preferred_language: data.preferred_language || "en",
          location_country: data.location_country || "",
          location_region: data.location_region || "",
          location_city: data.location_city || "",
          age: data.age || "",
          gender: data.gender || "",
          height_cm: data.height_cm || "",
          weight_kg: data.weight_kg || "",
          activity_level: data.activity_level || "",
          diet_type: data.diet_type || "",
          allergies: data.allergies || "",
          intolerances: data.intolerances || "",
          medical_conditions: data.medical_conditions || "",
          deficiencies: data.deficiencies || "",
          nutrition_goal: data.nutrition_goal || "",
          budget_level: data.budget_level || "",
          food_preferences: data.food_preferences || "",
          disliked_foods: data.disliked_foods || "",
          recommendation_notifications_enabled:
            data.recommendation_notifications_enabled == null
              ? true
              : !!data.recommendation_notifications_enabled,
          email_notifications_enabled:
            data.email_notifications_enabled == null
              ? true
              : !!data.email_notifications_enabled,
        });
      } catch (error) {
        console.error(error);
      }
    };

    const fetchReminders = async () => {
      try {
        const res = await getReminderPreferences();
        const data = res?.data || {};
        setReminders({
          enabled: !!data.reminders_enabled,
          breakfast_time: toInputTime(data.breakfast_time),
          lunch_time: toInputTime(data.lunch_time),
          dinner_time: toInputTime(data.dinner_time),
        });

        setForm((prev) => ({
          ...prev,
          recommendation_notifications_enabled:
            data.recommendation_notifications_enabled == null
              ? prev.recommendation_notifications_enabled
              : !!data.recommendation_notifications_enabled,
          email_notifications_enabled:
            data.email_notifications_enabled == null
              ? prev.email_notifications_enabled
              : !!data.email_notifications_enabled,
          preferred_language: data.preferred_language || prev.preferred_language,
        }));
      } catch (error) {
        console.error(error);
      }
    };

    fetchProfile();
    fetchReminders();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMessage(null);

    try {
      await updateProfile(form);
      setProfileMessage({ type: "success", text: t("profile.profileUpdated") });
    } catch (error) {
      console.error(error);
      setProfileMessage({ type: "error", text: t("profile.profileUpdateError") });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSaveReminders = async (e) => {
    e.preventDefault();
    setSavingReminders(true);
    setReminderMessage(null);

    try {
      await updateReminderPreferences({
        enabled: reminders.enabled,
        breakfast_time: reminders.breakfast_time || null,
        lunch_time: reminders.lunch_time || null,
        dinner_time: reminders.dinner_time || null,
        recommendation_notifications_enabled: form.recommendation_notifications_enabled,
        email_notifications_enabled: form.email_notifications_enabled,
      });
      setReminderMessage({ type: "success", text: t("profile.remindersSaved") });
    } catch (error) {
      console.error(error);
      setReminderMessage({ type: "error", text: t("profile.remindersSaveError") });
    } finally {
      setSavingReminders(false);
    }
  };

  const banner = (msg) =>
    msg && (
      <div
        className="mt-3 d-flex align-items-center gap-2 fade-in"
        style={{
          padding: "10px 14px", borderRadius: "var(--radius-sm)", fontSize: 13.5,
          background: msg.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
          color: msg.type === "success" ? "var(--cassava)" : "var(--danger)",
        }}
      >
        <i className={`bi ${msg.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-circle"}`} aria-hidden="true"></i>
        {msg.text}
      </div>
    );

  return (
    <div className="d-flex">
      <Sidebar />

      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />

        <div className="container p-4 fade-in" style={{ maxWidth: 600 }}>
          <div className="d-flex align-items-center gap-3 mb-4">
            <div className="app-topbar__avatar" style={{ width: 52, height: 52, fontSize: 20 }}>
              {form.username?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div>
              <h2 className="page-title mb-0">{t("profile.title")}</h2>
              <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>{t("profile.subtitle")}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card-soft mb-4">
            <label className="form-label">{t("forms.username")}</label>
            <input
              className="form-control mb-3"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />

            <label className="form-label">{t("forms.email")}</label>
            <input
              className="form-control mb-3"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <label className="form-label">{t("forms.phone")}</label>
            <input
              className="form-control mb-3"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label">{t("profile.preferredLanguage")}</label>
                <select
                  className="form-select"
                  value={form.preferred_language}
                  onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
                >
                  <option value="en">English</option>
                  <option value="fr">Français</option>
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">{t("profile.nutritionGoal")}</label>
                <input
                  className="form-control"
                  value={form.nutrition_goal}
                  onChange={(e) => setForm({ ...form, nutrition_goal: e.target.value })}
                  placeholder={t("profile.nutritionGoalPlaceholder")}
                />
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <label className="form-label">{t("profile.country")}</label>
                <input
                  className="form-control"
                  value={form.location_country}
                  onChange={(e) => setForm({ ...form, location_country: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">{t("profile.region")}</label>
                <input
                  className="form-control"
                  value={form.location_region}
                  onChange={(e) => setForm({ ...form, location_region: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">{t("profile.city")}</label>
                <input
                  className="form-control"
                  value={form.location_city}
                  onChange={(e) => setForm({ ...form, location_city: e.target.value })}
                />
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-md-4">
                <label className="form-label">{t("profile.age")}</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.age}
                  onChange={(e) => setForm({ ...form, age: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">{t("profile.heightCm")}</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.height_cm}
                  onChange={(e) => setForm({ ...form, height_cm: e.target.value })}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label">{t("profile.weightKg")}</label>
                <input
                  type="number"
                  className="form-control"
                  value={form.weight_kg}
                  onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
                />
              </div>
            </div>

            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label">{t("profile.activityLevel")}</label>
                <input
                  className="form-control"
                  value={form.activity_level}
                  onChange={(e) => setForm({ ...form, activity_level: e.target.value })}
                  placeholder={t("profile.activityLevelPlaceholder")}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">{t("profile.dietType")}</label>
                <input
                  className="form-control"
                  value={form.diet_type}
                  onChange={(e) => setForm({ ...form, diet_type: e.target.value })}
                  placeholder={t("profile.dietTypePlaceholder")}
                />
              </div>
            </div>

            <label className="form-label">{t("profile.allergies")}</label>
            <textarea
              className="form-control mb-3"
              rows={2}
              value={form.allergies}
              onChange={(e) => setForm({ ...form, allergies: e.target.value })}
              placeholder={t("profile.allergiesPlaceholder")}
            />

            <label className="form-label">{t("profile.intolerances")}</label>
            <textarea
              className="form-control mb-3"
              rows={2}
              value={form.intolerances}
              onChange={(e) => setForm({ ...form, intolerances: e.target.value })}
              placeholder={t("profile.intolerancesPlaceholder")}
            />

            <label className="form-label">{t("profile.medicalConditions")}</label>
            <textarea
              className="form-control mb-3"
              rows={2}
              value={form.medical_conditions}
              onChange={(e) => setForm({ ...form, medical_conditions: e.target.value })}
              placeholder={t("profile.medicalConditionsPlaceholder")}
            />

            <div className="row g-2 mb-3">
              <div className="col-md-6">
                <label className="form-label">{t("profile.deficiencies")}</label>
                <input
                  className="form-control"
                  value={form.deficiencies}
                  onChange={(e) => setForm({ ...form, deficiencies: e.target.value })}
                  placeholder={t("profile.deficienciesPlaceholder")}
                />
              </div>
              <div className="col-md-6">
                <label className="form-label">{t("profile.budgetLevel")}</label>
                <input
                  className="form-control"
                  value={form.budget_level}
                  onChange={(e) => setForm({ ...form, budget_level: e.target.value })}
                  placeholder={t("profile.budgetLevelPlaceholder")}
                />
              </div>
            </div>

            <label className="form-label">{t("profile.foodPreferences")}</label>
            <textarea
              className="form-control mb-3"
              rows={2}
              value={form.food_preferences}
              onChange={(e) => setForm({ ...form, food_preferences: e.target.value })}
            />

            <label className="form-label">{t("profile.dislikedFoods")}</label>
            <textarea
              className="form-control mb-3"
              rows={2}
              value={form.disliked_foods}
              onChange={(e) => setForm({ ...form, disliked_foods: e.target.value })}
            />

            <button className="btn btn-pepper btn-ripple" disabled={savingProfile}>
              {savingProfile ? t("common.saving") : t("common.saveChanges")}
            </button>

            {banner(profileMessage)}
          </form>

          {/* MEAL REMINDERS */}
          <form onSubmit={handleSaveReminders} className="card-soft">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 style={{ fontSize: 17, margin: 0 }}>{t("profile.dailyReminders")}</h4>

              <div className="form-check form-switch mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  checked={reminders.enabled}
                  onChange={(e) => setReminders({ ...reminders, enabled: e.target.checked })}
                  aria-label={t("profile.enableReminders")}
                />
              </div>
            </div>

            <p className="text-muted mb-3" style={{ fontSize: 13.5 }}>
              {t("profile.remindersText")}
            </p>

            <div className="d-flex flex-wrap gap-3 mb-3">
              <label className="form-check d-flex align-items-center gap-2 mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={form.recommendation_notifications_enabled}
                  onChange={(e) => setForm({ ...form, recommendation_notifications_enabled: e.target.checked })}
                />
                {t("profile.recommendationNotifications")}
              </label>

              <label className="form-check d-flex align-items-center gap-2 mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  checked={form.email_notifications_enabled}
                  onChange={(e) => setForm({ ...form, email_notifications_enabled: e.target.checked })}
                />
                {t("profile.emailNotifications")}
              </label>
            </div>

            {[
              { key: "breakfast_time", label: t("profile.breakfast"), icon: "bi-sunrise" },
              { key: "lunch_time", label: t("profile.lunch"), icon: "bi-sun" },
              { key: "dinner_time", label: t("profile.dinner"), icon: "bi-moon-stars" },
            ].map((meal) => (
              <div key={meal.key} className="mb-3 d-flex align-items-center justify-content-between">
                <label style={{ fontSize: 14 }}>
                  <i className={`bi ${meal.icon} me-2`} style={{ color: "var(--palmwine-dark)" }} aria-hidden="true"></i>
                  {meal.label}
                </label>
                <input
                  type="time"
                  className="form-control"
                  style={{ maxWidth: 150 }}
                  value={reminders[meal.key]}
                  disabled={!reminders.enabled}
                  onChange={(e) => setReminders({ ...reminders, [meal.key]: e.target.value })}
                />
              </div>
            ))}

            <button className="btn btn-pepper btn-ripple mt-1" disabled={savingReminders}>
              {savingReminders ? t("common.saving") : t("profile.saveReminderSettings")}
            </button>

            {banner(reminderMessage)}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
