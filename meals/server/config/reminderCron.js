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
        // In-app notification - shows up in their notification bell
        // immediately, doesn't depend on them checking email
        await NotificationModel.createNotification(
          user.id,
          suggestion
            ? `It's ${meal.label} time! How about trying "${suggestion}" today?`
            : `It's ${meal.label} time! Check out today's recipes.`,
          "meal_reminder"
        );

        if (!user.email) continue;

        await sendMail({
          to: user.email,
          subject: `Time for ${meal.label}! 🍽️`,
          html: `
            <p>Hi ${user.username || "there"},</p>
            <p>It's time for ${meal.label} — your daily reminder from the app!</p>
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
