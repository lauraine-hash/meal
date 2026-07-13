require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");

const recipeRoutes = require("./server/routes/reciperoute");
const restaurantRoutes = require("./server/routes/restaurantRoutes");
const menuRoutes = require("./server/routes/menuRoutes");
const reviewRoutes = require("./server/routes/reviewRoutes");
const ownerRequestRoutes = require("./server/routes/ownerRequestRoutes");
const userroute = require("./server/routes/userroute");
const dashboardRoutes = require("./server/routes/dashboardRoutes");
const recipeRequestRoutes = require("./server/routes/recipeRequestRoutes.js");
const notificationRoutes = require("./server/routes/notificationRoutes.js");
const aiChatRoutes = require("./server/routes/aiChatRoutes");
const profileRoutes = require("./server/routes/profileRoutes");
const authRoutes = require("./server/routes/authRoutes");
const favoriteRoutes = require("./server/routes/favoriteRoutes");
const adminRoutes = require("./server/routes/adminRoutes");
const savedRecipeRoutes = require("./server/routes/savedRecipeRoutes");
const orderRoutes = require("./server/routes/orderRoutes");
const paymentRoutes = require("./server/routes/paymentRoutes");
const paymentController = require("./server/controller/paymentController");
const reminderRoutes = require("./server/routes/reminderRoutes");
const { startReminderCron } = require("./server/config/reminderCron");
const { startSubscriptionRenewalCron } = require("./server/config/subscriptionRenewalCron");
const { startPayoutCron } = require("./server/config/payoutCron");

const app = express();

app.use(cors());
app.use(express.json());

// CamPay posts the final transaction status here as plain JSON once the
// customer confirms/declines the Mobile Money prompt on their phone.
// Unlike Stripe there's no signature to verify against a raw body, so
// this can sit after express.json() with everything else.
app.post("/api/payments/webhook", paymentController.handleWebhook);

/* =========================
   STATIC FILES
========================= */
app.use("/ingredient", express.static(path.join(__dirname, "front_end/client/public/ingredient")));
app.use("/pages", express.static(path.join(__dirname, "front_end/client/public/pages")));
app.use("/restaurant", express.static(path.join(__dirname, "front_end/client/public/restaurant")));

// Uploaded restaurant/menu images (saved by server/config/upload.js into
// server/uploads/..., served here from /uploads/... since publicPath()
// builds DB paths like "/uploads/restaurants/x.png"). This MUST point at
// server/uploads, not a project-root "uploads" folder - they used to be
// mismatched, which is why uploaded restaurant/menu images silently 404'd
// no matter how many times they were re-uploaded.
app.use("/uploads", express.static(path.join(__dirname, "server", "uploads")));

/* =========================
   API ROUTES
========================= */

// recipes
app.use("/api/recipes", recipeRoutes);

// restaurants
app.use("/api/restaurants", restaurantRoutes);

// menus
app.use("/api/menus", menuRoutes);

// reviews
app.use("/api/reviews", reviewRoutes);

// owner requests (client submits a request to become an owner)
app.use("/api", ownerRequestRoutes);

// users (register/login - canonical endpoints used by the frontend)
app.use("/api/users", userroute);

// dashboard (user stats)
app.use("/api/dashboard", dashboardRoutes);

// favorites (favorite restaurants)
app.use("/api/favorites", favoriteRoutes);

// saved recipes
app.use("/api/saved-recipes", savedRecipeRoutes);

// orders
app.use("/api/orders", orderRoutes);

// payments (CamPay Mobile Money - webhook is mounted separately above)
app.use("/api/payments", paymentRoutes);

// meal reminder preferences
app.use("/api/reminders", reminderRoutes);

// recipe requests (client submits a recipe -> admin reviews)
app.use("/api/recipe-request", recipeRequestRoutes);

// notifications
app.use("/api/notifications", notificationRoutes);

// ai chat
app.use("/api/ai-chat", aiChatRoutes);

// profile
app.use("/api/profile", profileRoutes);

// auth (legacy/duplicate of /api/users - kept mounted so nothing breaks,
// but new frontend work should use /api/users)
app.use("/api/auth", authRoutes);

// admin (users list + owner-request approval, role === "admin" only)
app.use("/api/admin", adminRoutes);

app.get("/api/test", (req, res) => {
  res.json({ message: "working" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  startReminderCron();
  startSubscriptionRenewalCron();
  startPayoutCron();
});