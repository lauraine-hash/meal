const AuthModel = require("../model/authModel");

const profileController = {
  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      const profile =
        await AuthModel.getProfile(userId);

      if (!profile) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      return res.status(200).json({
        success: true,
        data: profile,
      });
    } catch (error) {
      console.error("Get profile error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch profile",
      });
    }
  },

  async updateProfile(req, res) {
    try {
      const userId = req.user.id;

      const {
        username,
        email,
        phone,
        preferred_language,
        recommendation_notifications_enabled,
        email_notifications_enabled,
        location_country,
        location_region,
        location_city,
        age,
        gender,
        height_cm,
        weight_kg,
        activity_level,
        diet_type,
        allergies,
        intolerances,
        medical_conditions,
        deficiencies,
        nutrition_goal,
        budget_level,
        food_preferences,
        disliked_foods,
      } = req.body;

      if (!username || !email) {
        return res.status(400).json({
          success: false,
          message:
            "Username and email are required",
        });
      }

      const updated =
        await AuthModel.updateProfile(
          userId,
          {
            username,
            email,
            phone,
            preferred_language,
            recommendation_notifications_enabled,
            email_notifications_enabled,
            location_country,
            location_region,
            location_city,
            age,
            gender,
            height_cm,
            weight_kg,
            activity_level,
            diet_type,
            allergies,
            intolerances,
            medical_conditions,
            deficiencies,
            nutrition_goal,
            budget_level,
            food_preferences,
            disliked_foods,
          }
        );

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: "User not found",
        });
      }

      const profile =
        await AuthModel.getProfile(userId);

      return res.status(200).json({
        success: true,
        message: "Profile updated successfully",
        data: profile,
      });
    } catch (error) {
      console.error("Update profile error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update profile",
      });
    }
  },
};

module.exports = profileController;