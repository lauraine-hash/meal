const cron = require("node-cron");
const AuthModel = require("../model/authModel");
const RecipeModel = require("../model/recipeModel");
const NotificationModel = require("../model/notificationModel");
const { sendMail } = require("./mailer");

const MEALS = [
  { column: "breakfast_time", label: "breakfast" },
  { column: "lunch_time", label: "lunch" },
  { column: "dinner_time", label: "dinner" },
];

function safeLang(v) {
  if (v === "fr") return "fr";
  if (v === "es") return "es";
  return "en";
}

function buildRecommendationMessage(user, mealLabel, suggestion) {
  const lang = safeLang(user?.preferred_language);
  const mealLabelLocalized =
    lang === "fr"
      ? { breakfast: "petit-déjeuner", lunch: "déjeuner", dinner: "dîner" }[mealLabel] || mealLabel
      : lang === "es"
        ? { breakfast: "desayuno", lunch: "almuerzo", dinner: "cena" }[mealLabel] || mealLabel
        : mealLabel;
  const city = user?.location_city || user?.location_country || null;
  const diet = user?.diet_type || null;
  const goal = user?.nutrition_goal || null;
  const prefs = user?.food_preferences || null;

  if (lang === "fr") {
    const context = [
      diet ? `régime ${diet}` : null,
      goal ? `objectif ${goal}` : null,
      prefs ? `préférences: ${prefs}` : null,
      city ? `zone: ${city}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    return suggestion
      ? `Il est l'heure du ${mealLabelLocalized}. Suggestion: \"${suggestion}\". ${context ? `Profil pris en compte (${context}).` : ""}`.trim()
      : `Il est l'heure du ${mealLabelLocalized}. Consultez les recettes recommandées pour votre profil.`;
  }

  if (lang === "es") {
    const context = [
      diet ? `dieta ${diet}` : null,
      goal ? `objetivo ${goal}` : null,
      prefs ? `preferencias: ${prefs}` : null,
      city ? `zona: ${city}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    return suggestion
      ? `Es hora de ${mealLabelLocalized}. Sugerencia: \"${suggestion}\". ${context ? `Perfil considerado (${context}).` : ""}`.trim()
      : `Es hora de ${mealLabelLocalized}. Revisa recetas recomendadas para tu perfil.`;
  }

  const context = [
    diet ? `diet ${diet}` : null,
    goal ? `goal ${goal}` : null,
    prefs ? `preferences: ${prefs}` : null,
    city ? `area: ${city}` : null,
  ]
    .filter(Boolean)
    .join(" | ");

  return suggestion
    ? `It's ${mealLabelLocalized} time. Suggestion: "${suggestion}". ${context ? `Profile considered (${context}).` : ""}`.trim()
    : `It's ${mealLabelLocalized} time. Check today's recommended recipes for your profile.`;
}

// Cameroon doesn't observe daylight saving, so this is a fixed UTC+1 offset,
// but using Intl with a real IANA timezone is more robust than hardcoding.
function getCurrentHHMM() {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Douala",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  return formatter.format(new Date()); // "HH:MM"
}

async function pickRandomRecipeName() {
  try {
    const recipes = await RecipeModel.getAllRecipes();
    if (!recipes || recipes.length === 0) return null;
    return recipes[Math.floor(Math.random() * recipes.length)].name;
  } catch (error) {
    return null;
  }
}

async function runReminderCheck() {
  const currentHHMM = getCurrentHHMM();

  for (const meal of MEALS) {
    try {
      const users = await AuthModel.getUsersForMealReminder(meal.column, currentHHMM);

      if (users.length === 0) continue;

      const suggestion = await pickRandomRecipeName();

      for (const user of users) {
        const message = buildRecommendationMessage(user, meal.label, suggestion);

        await NotificationModel.createNotification(
          user.id,
          message,
          "meal_reminder"
        );

        if (!user.email || user.email_notifications_enabled === 0) continue;

        const lang = safeLang(user?.preferred_language);
        const subject =
          lang === "fr"
            ? `Rappel ${meal.label} 🍽️`
            : lang === "es"
              ? `Recordatorio de ${meal.label} 🍽️`
              : `Time for ${meal.label}! 🍽️`;

        const intro =
          lang === "fr"
            ? `Bonjour ${user.username || ""},`
            : lang === "es"
              ? `Hola ${user.username || ""},`
              : `Hi ${user.username || "there"},`;

        await sendMail({
          to: user.email,
          subject,
          html: `
            <p>${intro}</p>
            <p>${message}</p>
            ${suggestion ? `<p>Feeling indecisive? Try <strong>${suggestion}</strong> today.</p>` : ""}
            <p>Bon appétit! 🍲</p>
            <p style="font-size:12px;color:#888;">
              You're receiving this because you turned on meal reminders in your profile.
              You can turn them off anytime from there.
            </p>
          `,
        });
      }

      console.log(`[reminders] Sent ${meal.label} reminder to ${users.length} user(s) at ${currentHHMM}`);
    } catch (error) {
      console.error(`[reminders] Failed checking ${meal.label} reminders:`, error.message);
    }
  }
}

async function runSubscriptionExpiryCheck() {
  try {
    const expiringSoon = await AuthModel.getSubscriptionsExpiringSoon(3); // next 3 days

    for (const sub of expiringSoon) {
      if (!sub.email) continue;

      const planLabel = sub.purpose === "ai" ? "AI Assistant" : "Restaurant Owner";
      const price = sub.purpose === "ai" ? 5000 : 10000;
      const expiresDate = new Date(sub.expires_at).toLocaleDateString("en-GB", {
        day: "numeric", month: "long",
      });

      await sendMail({
        to: sub.email,
        subject: `Your ${planLabel} subscription renews soon`,
        html: `
          <p>Hi ${sub.username || "there"},</p>
          <p>Your <strong>${planLabel}</strong> subscription (${price} FCFA/month) is set to renew on <strong>${expiresDate}</strong>.</p>
          <p>If your card on file is valid, this should renew automatically - no action needed.
          If you'd like to cancel or update your payment method, please do so before that date.</p>
        `,
      });
    }

    if (expiringSoon.length > 0) {
      console.log(`[reminders] Sent ${expiringSoon.length} subscription-renewal reminder(s).`);
    }
  } catch (error) {
    console.error("[reminders] Failed checking subscription expiries:", error.message);
  }
}

function startReminderCron() {
  // Meal reminders: checked every minute
  cron.schedule("* * * * *", runReminderCheck);

  // Subscription expiry reminders: checked once a day at 08:00 Africa/Douala
  cron.schedule("0 8 * * *", runSubscriptionExpiryCheck, { timezone: "Africa/Douala" });

  console.log("[reminders] Meal reminder (every minute) and subscription-expiry (daily 08:00) cron jobs started.");
}

module.exports = { startReminderCron };
