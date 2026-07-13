import { useEffect, useState } from "react";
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
  const [form, setForm] = useState({ username: "", email: "", phone: "" });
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
      setProfileMessage({ type: "success", text: "Profile updated." });
    } catch (error) {
      console.error(error);
      setProfileMessage({ type: "error", text: "Failed to update profile." });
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
      });
      setReminderMessage({ type: "success", text: "Meal reminder preferences saved." });
    } catch (error) {
      console.error(error);
      setReminderMessage({ type: "error", text: "Failed to save preferences." });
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
              <h2 className="page-title mb-0">Profile</h2>
              <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>Manage your account details</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card-soft mb-4">
            <label className="form-label">Username</label>
            <input
              className="form-control mb-3"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
            />

            <label className="form-label">Email</label>
            <input
              className="form-control mb-3"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />

            <label className="form-label">Phone</label>
            <input
              className="form-control mb-3"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />

            <button className="btn btn-pepper btn-ripple" disabled={savingProfile}>
              {savingProfile ? "Saving..." : "Save changes"}
            </button>

            {banner(profileMessage)}
          </form>

          {/* MEAL REMINDERS */}
          <form onSubmit={handleSaveReminders} className="card-soft">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h4 style={{ fontSize: 17, margin: 0 }}>Daily meal reminders</h4>

              <div className="form-check form-switch mb-0">
                <input
                  className="form-check-input"
                  type="checkbox"
                  role="switch"
                  checked={reminders.enabled}
                  onChange={(e) => setReminders({ ...reminders, enabled: e.target.checked })}
                  aria-label="Enable daily meal reminders"
                />
              </div>
            </div>

            <p className="text-muted mb-3" style={{ fontSize: 13.5 }}>
              Get an email when it's time to eat. Leave a meal blank to skip it.
            </p>

            {[
              { key: "breakfast_time", label: "Breakfast", icon: "bi-sunrise" },
              { key: "lunch_time", label: "Lunch", icon: "bi-sun" },
              { key: "dinner_time", label: "Dinner", icon: "bi-moon-stars" },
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
              {savingReminders ? "Saving..." : "Save reminder settings"}
            </button>

            {banner(reminderMessage)}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
