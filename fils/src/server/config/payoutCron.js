const cron = require("node-cron");
const OrderModel = require("../model/orderModel");
const NotificationModel = require("../model/notificationModel");
const campay = require("./campay");
const { sendMail } = require("./mailer");

// Automatically pays restaurant owners for orders they've marked
// "completed", once a 2-hour dispute window has passed with no problem
// reported by the customer. This replaces the manual "Settlements" tab
// for orders that go through this path - the admin no longer has to be
// online or click anything for these to get paid.
//
// Safety model (read before changing any of this):
//   1. An order only becomes payout-eligible after completed_at is more
//      than DISPUTE_WINDOW_HOURS old (see orderModel.getOrdersReadyForPayout).
//   2. A customer's "Report a problem" (payout_status = 'disputed')
//      permanently removes it from this list - disputed orders are never
//      auto-paid, full stop.
//   3. claimOrderForPayout does an atomic 'none' -> 'processing' UPDATE
//      before we ever call CamPay. Only the caller that actually flips
//      that row (affectedRows > 0) proceeds - if two cron runs somehow
//      overlap, only one of them will "win" the claim for a given order,
//      so the same order can never be disbursed twice.
//   4. If the CamPay call itself fails, we mark 'failed' (not silently
//      retried) so a human has to look at it - a failed payout usually
//      means a bad phone number or an insufficient-balance situation
//      that isn't safe to just keep retrying blindly.
//   5. If our own code throws before we even get a CamPay response (e.g.
//      a network blip), we release the claim back to 'none' so the next
//      run retries it - only genuine CamPay-confirmed failures become
//      'failed'.
const DISPUTE_WINDOW_HOURS = 2;

// Set to true the first time we detect the payout_status/completed_at
// columns don't exist yet (migration not run). Once that happens we stop
// trying every 15 minutes and log a single clear one-time message
// instead of a repeating SQL error - this feature is entirely optional
// until you're ready for it, so silence-by-default is the right call.
let migrationMissingWarned = false;

function isMissingPayoutColumnsError(error) {
  // MySQL: "Unknown column 'payout_status' in 'field list'" / similar,
  // code ER_BAD_FIELD_ERROR (1054).
  return error?.code === "ER_BAD_FIELD_ERROR" || /unknown column/i.test(error?.message || "");
}

async function payoutOrder(order) {
  const claimed = await OrderModel.claimOrderForPayout(order.id);
  if (!claimed) {
    // Another run already claimed it (or it moved on) - skip silently.
    return;
  }

  if (!order.owner_phone) {
    await OrderModel.markPayoutFailed(order.id, "Restaurant owner has no phone number on file.");
    console.error(`[payout-cron] Order ${order.id}: owner ${order.owner_id} has no phone number - marked failed.`);
    return;
  }

  try {
    const result = await campay.initiateWithdraw({
      amount: order.total_amount,
      to: order.owner_phone,
      description: `Payout for order #${order.id} - ${order.restaurant_name}`,
      externalReference: `payout-order-${order.id}`,
    });

    // CamPay's withdraw call can itself come back as FAILED (e.g.
    // insufficient balance, invalid number) without throwing - treat
    // that the same as a caught error, not a success.
    if (result?.status === "FAILED") {
      await OrderModel.markPayoutFailed(order.id, `CamPay declined the payout (${result.reference || "no reference"}).`);
      console.error(`[payout-cron] Order ${order.id}: CamPay withdraw came back FAILED.`, result);
      return;
    }

    await OrderModel.markPayoutSucceeded(order.id, result.reference);

    await NotificationModel.createOwnerNotification(
      order.owner_id,
      order.restaurant_id,
      `${Number(order.total_amount).toLocaleString()} FCFA for order #${order.id} was sent to your Mobile Money automatically.`,
      "payout"
    );

    console.log(`[payout-cron] Paid out order ${order.id} (${order.total_amount} FCFA) to owner ${order.owner_id}, ref ${result.reference}.`);
  } catch (error) {
    const message = error?.response?.data?.detail || error?.response?.data?.message || error.message;

    // ER301 = insufficient balance for that carrier - this is a real,
    // actionable failure (the admin needs to top up), not a transient
    // blip, so it should NOT be silently retried forever.
    const isInsufficientBalance = error?.response?.data?.code === "ER301";

    if (isInsufficientBalance) {
      await OrderModel.markPayoutFailed(order.id, "Insufficient CamPay balance for this carrier.");
      console.error(`[payout-cron] Order ${order.id}: insufficient balance, marked failed.`);
    } else {
      // Unknown/transient error - release the claim so the next run retries.
      await OrderModel.releaseOrderPayoutClaim(order.id);
      console.error(`[payout-cron] Order ${order.id}: withdraw request failed, will retry next run.`, message);
    }
  }
}

async function runPayoutCheck() {
  // DISABLED - see startPayoutCron below for why. Kept for reference in
  // case a hybrid pooled-payout path is reintroduced later.
  if (migrationMissingWarned) {
    return;
  }

  try {
    const readyOrders = await OrderModel.getOrdersReadyForPayout(DISPUTE_WINDOW_HOURS);

    for (const order of readyOrders) {
      await payoutOrder(order);
    }

    if (readyOrders.length) {
      console.log(`[payout-cron] Processed ${readyOrders.length} order(s) ready for payout.`);
    }
  } catch (error) {
    if (isMissingPayoutColumnsError(error)) {
      migrationMissingWarned = true;
      console.warn(
        "[payout-cron] Automatic payout columns don't exist yet (migrations/001_auto_payout.sql hasn't been run) - " +
        "automatic payouts are disabled for this server run. Owners can still be paid manually from the Settlements tab. " +
        "Run the migration whenever you're ready to enable this."
      );
      return;
    }
    console.error("[payout-cron] Payout check failed:", error);
  }
}

function startPayoutCron() {
  // DISABLED: this cron paid restaurant owners out of a pooled platform
  // CamPay balance (customer -> platform -> owner). The app has since
  // moved to direct-to-restaurant payments (customer -> restaurant's own
  // CamPay account directly, see paymentController.createOrderCheckout
  // and restaurantmodel.js's per-restaurant credentials) - there is no
  // pooled balance left to disburse from, so this cron would have
  // nothing meaningful to do. Left in place (not deleted) in case a
  // hybrid/pooled path is ever reintroduced for restaurants without
  // their own CamPay account.
  console.log("[payout-cron] Disabled - payments are now direct-to-restaurant, no pooled payout needed.");
}

module.exports = { startPayoutCron, runPayoutCheck };
