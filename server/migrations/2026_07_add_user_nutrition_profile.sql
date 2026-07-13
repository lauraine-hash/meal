-- Add nutrition profile and notification preference fields used by the AI assistant
-- and personalized meal recommendation reminders.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS preferred_language VARCHAR(10) NULL AFTER dinner_time,
  ADD COLUMN IF NOT EXISTS recommendation_notifications_enabled TINYINT(1) NOT NULL DEFAULT 1 AFTER preferred_language,
  ADD COLUMN IF NOT EXISTS email_notifications_enabled TINYINT(1) NOT NULL DEFAULT 1 AFTER recommendation_notifications_enabled,
  ADD COLUMN IF NOT EXISTS location_country VARCHAR(120) NULL AFTER email_notifications_enabled,
  ADD COLUMN IF NOT EXISTS location_region VARCHAR(120) NULL AFTER location_country,
  ADD COLUMN IF NOT EXISTS location_city VARCHAR(120) NULL AFTER location_region,
  ADD COLUMN IF NOT EXISTS age INT NULL AFTER location_city,
  ADD COLUMN IF NOT EXISTS gender VARCHAR(40) NULL AFTER age,
  ADD COLUMN IF NOT EXISTS height_cm DECIMAL(5,2) NULL AFTER gender,
  ADD COLUMN IF NOT EXISTS weight_kg DECIMAL(5,2) NULL AFTER height_cm,
  ADD COLUMN IF NOT EXISTS activity_level VARCHAR(80) NULL AFTER weight_kg,
  ADD COLUMN IF NOT EXISTS diet_type VARCHAR(80) NULL AFTER activity_level,
  ADD COLUMN IF NOT EXISTS allergies TEXT NULL AFTER diet_type,
  ADD COLUMN IF NOT EXISTS intolerances TEXT NULL AFTER allergies,
  ADD COLUMN IF NOT EXISTS medical_conditions TEXT NULL AFTER intolerances,
  ADD COLUMN IF NOT EXISTS deficiencies TEXT NULL AFTER medical_conditions,
  ADD COLUMN IF NOT EXISTS nutrition_goal VARCHAR(120) NULL AFTER deficiencies,
  ADD COLUMN IF NOT EXISTS budget_level VARCHAR(40) NULL AFTER nutrition_goal,
  ADD COLUMN IF NOT EXISTS food_preferences TEXT NULL AFTER budget_level,
  ADD COLUMN IF NOT EXISTS disliked_foods TEXT NULL AFTER food_preferences;