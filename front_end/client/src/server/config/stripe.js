let stripe = null;

if (process.env.STRIPE_SECRET_KEY) {
  stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
} else {
  console.warn(
    "[stripe] STRIPE_SECRET_KEY not set in .env - payment routes will return an error until it's configured."
  );
}

module.exports = stripe;
