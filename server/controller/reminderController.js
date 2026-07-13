const AuthModel = require("../model/authModel");

const reminderController = {
  // GET /api/reminders
  async getPreferences(req, res) {
    try {
      const prefs = await AuthModel.getReminderPreferences(req.user.id);
      return res.status(200).json({ success: true, data: prefs });
    } catch (error) {
      console.error("Get reminder preferences error:", error);
      return res.status(500).json({ success: false, message: "Failed to fetch preferences" });
    }
  },

  // PUT /api/reminders   { enabled, breakfast_time, lunch_time, dinner_time }
  async updatePreferences(req, res) {
    try {
      const {
        enabled,
        breakfast_time,
        lunch_time,
        dinner_time,
        recommendation_notifications_enabled,
        email_notifications_enabled,
      } = req.body;

      await AuthModel.updateReminderPreferences(req.user.id, {
        enabled,
        breakfast_time,
        lunch_time,
        dinner_time,
        recommendation_notifications_enabled,
        email_notifications_enabled,
      });

      return res.status(200).json({ success: true, message: "Reminder preferences updated" });
    } catch (error) {
      console.error("Update reminder preferences error:", error);
      return res.status(500).json({ success: false, message: "Failed to update preferences" });
    }
  },
};

module.exports = reminderController;
