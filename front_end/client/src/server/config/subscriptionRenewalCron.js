const cron = require("node-cron");
const AuthModel = require("../model/authModel");
const CampayTransactionModel = require("../model/campayTransactionModel");
const campay = require("./campay");
const { sendMail } = require("./mailer");

// CamPay has no built-in recurring billing like Stripe subscriptions -
// we re-implement it here: once a day, find every subscriber whose
// expiry is within the next day, and push a fresh Mobile Money
// collection prompt to the phone number they used last time. If it
// succeeds, the webhook/poll flow in paymentController extends their
// expiry by another month, same as a first-time subscription.
//
// If the renewal charge fails (declined, insufficient funds, no
// response), we simply don't extend the expiry - isOwnerSubscribed's
// 3-day grace period gives them a short window to notice and retry
// manually from the dashboard before being locked out.

async function chargeRenewal(user, purpose, amount, description) {
  try {
    const collect = await campay.initiateCollect({
      amount,
      phone: user.phone,
      description,
      externalReference: `${purpose}-renewal-${user.id}-${Date.now()}`,
    });

    await CampayTransactionModel.create({
      reference: collect.reference,
      purpose: purpose === "ai" ? "ai_subscription" : "owner_subscription",
      userId: user.id,
      phone: user.phone,
      amount,
    });

    console.log(`[campay-renewal] Renewal charge sent for user ${user.id} (${purpose}), ref ${collect.reference}`);
  } catch (error) {
    console.error(`[campay-renewal] Failed to charge renewal for user ${user.id} (${purpose}):`, error?.response?.data || error.message);

    if (user.email) {
      await sendMail({
        to: user.email,
        subject: "Your subscription renewal payment failed",
        html: `
          <p>Hi ${user.username || "there"},</p>
          <p>We tried to renew your ${purpose === "ai" ? "AI Assistant" : "Restaurant Owner"} subscription via Mobile Money, but the charge could not be started.</p>
          <p>Please open the app and renew manually to avoid losing access.</p>
        `,
      }).catch(() => {});
    }
  }
}

async function runRenewalCheck() {
  try {
    const aiDue = await AuthModel.getAiSubscriptionsDueForRenewal(1);
    for (const user of aiDue) {
      await chargeRenewal(user, "ai", 5000, "AI Assistant - Monthly renewal");
    }

    const ownerDue = await AuthModel.getOwnerSubscriptionsDueForRenewal(1);
    for (const user of ownerDue) {
      await chargeRenewal(user, "owner", 10000, "Restaurant Owner - Monthly renewal");
    }

    if (aiDue.length || ownerDue.length) {
      console.log(`[campay-renewal] Processed ${aiDue.length} AI + ${ownerDue.length} owner renewal(s).`);
    }
  } catch (error) {
    console.error("[campay-renewal] Renewal check failed:", error);
  }
}

function startSubscriptionRenewalCron() {
  // Once a day at 07:00 Cameroon time - gives the customer all day to
  // notice a failed charge (email above) and retry manually if needed
  cron.schedule("0 7 * * *", runRenewalCheck, { timezone: "Africa/Douala" });
  console.log("[campay-renewal] Subscription renewal cron scheduled (daily 07:00 Africa/Douala).");
}

module.exports = { startSubscriptionRenewalCron, runRenewalCheck };
