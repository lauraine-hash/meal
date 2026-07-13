const axios = require("axios");
const crypto = require("crypto");

// CamPay is a Cameroon-focused Mobile Money aggregator (MTN MoMo + Orange
// Money). Unlike Stripe there's no hosted checkout page - you POST a
// phone number + amount to /api/collect/, CamPay pushes a payment
// prompt to that phone, the customer enters their MoMo/OM PIN, and the
// result arrives either via webhook or by polling /api/transaction/{ref}.
//
// Docs: https://documenter.getpostman.com/view/2391374/T1LV8PVA
//
// MULTI-TENANT: each restaurant has its OWN CamPay account (own
// username/password, stored encrypted on the restaurants table - see
// server/model/restaurantmodel.js). Every function that moves money
// takes a `credentials: { username, password }` argument identifying
// WHICH restaurant's CamPay account to authenticate as - there is no
// single global "platform" CamPay account anymore. This is what makes
// each restaurant get paid directly, instead of money pooling with the
// admin first.
const BASE_URL = process.env.CAMPAY_BASE_URL || "https://demo.campay.net/api"; // swap to https://www.campay.net/api in production

// SIMULATION MODE - no real CamPay account or network calls needed at
// all, for ANY restaurant. Every function below fakes a realistic
// response with the same shape real CamPay returns, so nothing else in
// the app (controllers, frontend) needs to know the difference. Turn
// this off (CAMPAY_SIMULATE=false) once restaurants have real CamPay
// accounts to plug in.
const SIMULATE = String(process.env.CAMPAY_SIMULATE || "true").toLowerCase() === "true";

if (SIMULATE) {
  console.warn(
    "[campay-sim] Running in SIMULATION MODE - no real money moves, no CamPay account needed for any restaurant. " +
    "Set CAMPAY_SIMULATE=false in .env once restaurants have real CamPay credentials to go live."
  );
}

// In-memory store of simulated transactions, so getTransactionStatus can
// report a consistent status for a reference across repeated polls
// within the same server run. Resets on restart - that's fine, this is
// only ever for local testing/demo purposes.
const simulatedTransactions = new Map();

function fakeReference() {
  return crypto.randomUUID();
}

// Simulated collections go PENDING -> SUCCESSFUL after a short delay, to
// mimic the real customer-enters-PIN wait. A phone number ending in "00"
// simulates a declined/failed payment, so the failure path in the UI
// (MobileMoneyModal's "failed" stage) can be tested too.
function simulateInitiateCollect({ amount, phone, description, externalReference }) {
  const reference = fakeReference();
  const willFail = String(phone || "").endsWith("00");

  simulatedTransactions.set(reference, {
    reference,
    external_reference: externalReference,
    status: "PENDING",
    amount: String(Math.round(amount)),
    currency: "XAF",
    operator: String(phone || "").startsWith("2376") ? "MTN" : "ORANGE",
    resolveAt: Date.now() + 5000, // ~5s, like waiting for a PIN entry
    finalStatus: willFail ? "FAILED" : "SUCCESSFUL",
  });

  console.log(`[campay-sim] Simulated collect started: ${reference} (${amount} XAF from ${phone}) - "${description}"`);
  return { reference, ussd_code: null, operator: simulatedTransactions.get(reference).operator };
}

function simulateGetTransactionStatus(reference) {
  const tx = simulatedTransactions.get(reference);

  if (!tx) {
    // Mirrors real CamPay's behavior for an unknown/expired reference.
    const error = new Error("Transaction not found");
    error.response = { data: { detail: "Transaction not found" }, status: 404 };
    throw error;
  }

  if (tx.status === "PENDING" && Date.now() >= tx.resolveAt) {
    tx.status = tx.finalStatus;
  }

  return { ...tx };
}

// Simulated withdrawals succeed instantly (no PIN step for disbursements
// in real CamPay either). A destination number ending in "00" simulates
// a declined payout.
function simulateInitiateWithdraw({ amount, to, description, externalReference }) {
  const reference = fakeReference();
  const willFail = String(to || "").endsWith("00");

  const result = {
    reference,
    external_reference: externalReference,
    status: willFail ? "FAILED" : "SUCCESSFUL",
    amount: String(Math.round(amount)),
    currency: "XAF",
    operator: String(to || "").startsWith("2376") ? "MTN" : "ORANGE",
  };

  console.log(`[campay-sim] Simulated withdrawal: ${reference} (${amount} XAF to ${to}) - "${description}" -> ${result.status}`);
  return result;
}

function simulateGetBalance() {
  return { total_balance: 5000000, mtn_balance: 2500000, orange_balance: 2500000, currency: "XAF" };
}

// Access tokens expire - cache per-credential-set (keyed by username) so
// different restaurants' tokens don't collide or overwrite each other,
// and refetch a little before expiry rather than on every request.
const tokenCache = new Map(); // username -> { token, expiresAt }

async function getAccessToken({ username, password }) {
  const cached = tokenCache.get(username);
  if (cached && Date.now() < cached.expiresAt) {
    return cached.token;
  }

  const res = await axios.post(`${BASE_URL}/token/`, { username, password });

  const token = res.data.token;
  // CamPay tokens are typically valid ~1 hour - refresh a few minutes early
  tokenCache.set(username, { token, expiresAt: Date.now() + 55 * 60 * 1000 });

  return token;
}

async function authedClient(credentials) {
  const token = await getAccessToken(credentials);
  return axios.create({
    baseURL: BASE_URL,
    headers: { Authorization: `Token ${token}` },
  });
}

function assertCredentials(credentials, action) {
  if (SIMULATE) return; // simulation never needs real credentials

  if (!credentials || !credentials.username || !credentials.password) {
    const error = new Error(
      `Cannot ${action}: this restaurant hasn't configured its CamPay credentials yet.`
    );
    error.code = "CAMPAY_NOT_CONFIGURED";
    throw error;
  }
}

/**
 * Initiates a Mobile Money collection request FOR A SPECIFIC RESTAURANT
 * (authenticated with that restaurant's own CamPay credentials) - money
 * lands directly in their account, never the platform's. Returns
 * immediately with a PENDING reference - the customer confirms on their
 * phone, and the final status arrives via webhook or polling
 * getTransactionStatus.
 *
 * credentials: { username, password } - the restaurant's own CamPay app
 * credentials (see restaurantmodel.js getCampayCredentials, which
 * decrypts them). Ignored entirely in simulation mode.
 *
 * phone must include the country code, no leading +, e.g. "237670000000"
 */
async function initiateCollect({ credentials, amount, phone, description, externalReference }) {
  if (SIMULATE) return simulateInitiateCollect({ amount, phone, description, externalReference });

  assertCredentials(credentials, "accept payment");
  const client = await authedClient(credentials);
  const res = await client.post("/collect/", {
    amount: String(Math.round(amount)), // XAF has no decimals
    currency: "XAF",
    from: phone,
    description,
    external_reference: externalReference,
  });
  return res.data; // { reference, ussd_code, operator, ... }
}

/**
 * credentials required in live mode: the transaction lookup itself is
 * scoped to whichever CamPay account created it, so we need to
 * authenticate as that same restaurant to check on it.
 */
async function getTransactionStatus(reference, credentials) {
  if (SIMULATE) return simulateGetTransactionStatus(reference);

  assertCredentials(credentials, "check payment status");
  const client = await authedClient(credentials);
  const res = await client.get(`/transaction/${reference}/`);
  return res.data; // { reference, external_reference, status, amount, operator, ... }
}

/**
 * Disburses (withdraws) money from a restaurant's own CamPay balance.
 * Kept for completeness/backwards compatibility, but the direct-payment
 * model means restaurants are paid straight from customer checkout -
 * this is no longer the primary payout path.
 */
async function initiateWithdraw({ credentials, amount, to, description, externalReference }) {
  if (SIMULATE) return simulateInitiateWithdraw({ amount, to, description, externalReference });

  assertCredentials(credentials, "process a payout");
  const client = await authedClient(credentials);
  const res = await client.post("/withdraw/", {
    amount: String(Math.round(amount)), // XAF has no decimals
    currency: "XAF",
    to,
    description,
    external_reference: externalReference,
  });
  return res.data; // { reference, status, amount, operator, ... }
}

/**
 * Current balance for a specific restaurant's CamPay account, split by
 * carrier.
 */
async function getBalance(credentials) {
  if (SIMULATE) return simulateGetBalance();

  assertCredentials(credentials, "check balance");
  const client = await authedClient(credentials);
  const res = await client.get("/balance/");
  return res.data; // { total_balance, mtn_balance, orange_balance, currency }
}

/**
 * Verifies a restaurant's CamPay credentials actually work, by
 * attempting to fetch an access token with them. Used during owner
 * onboarding ("Payment Setup") to confirm before saving. Always
 * succeeds in simulation mode - there's nothing real to check.
 */
async function verifyCredentials({ username, password }) {
  if (SIMULATE) return true;

  if (!username || !password) return false;

  try {
    await axios.post(`${BASE_URL}/token/`, { username, password });
    return true;
  } catch {
    return false;
  }
}

module.exports = {
  initiateCollect,
  getTransactionStatus,
  initiateWithdraw,
  getBalance,
  verifyCredentials,
  isSimulated: SIMULATE,
};
