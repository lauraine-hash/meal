import axios from "axios";

// Base URL for the Express backend (see server.js) - override with
// VITE_API_URL in .env if the backend runs somewhere other than localhost:5000.
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Same origin, without the trailing "/api" - this is where static files
// (/uploads/..., /pages/..., /ingredient/...) actually live.
const ORIGIN = BASE_URL.replace(/\/api\/?$/, "");

// Builds a usable <img src> from whatever the API gives us for an image
// field. Handles every shape that shows up in this codebase:
//  - null/empty              -> a neutral placeholder (never a broken-image icon)
//  - a full http(s) URL      -> returned as-is (e.g. a recipe submitted with an external image link)
//  - a relative path from the API ("/uploads/...", "/pages/...", "/ingredient/...")
//    -> prefixed with the backend origin, NOT the frontend's own origin
// Several pages used to hardcode "http://localhost:5000" directly, which
// silently breaks every image the moment the app isn't running on
// localhost. Route everything through here instead.
// Neutral "no image" placeholder as an inline data URI - deliberately not a
// file path, so it renders even if static routing is misconfigured (which
// is exactly the class of bug this helper exists to work around).
const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
      <rect width="400" height="300" fill="#ECE7DF"/>
      <g fill="#B8AFA0">
        <circle cx="200" cy="120" r="34"/>
        <path d="M110 230c8-46 46-78 90-78s82 32 90 78z"/>
      </g>
    </svg>`
  );

export const IMAGE_PLACEHOLDER = PLACEHOLDER_IMAGE;

export const getImageUrl = (path, fallback = PLACEHOLDER_IMAGE) => {
  if (!path) return fallback;
  if (/^https?:\/\//i.test(path)) return path;
  return `${ORIGIN}${path.startsWith("/") ? path : `/${path}`}`;
};

const API = axios.create({ baseURL: BASE_URL });

// Attach the JWT (set by Login/Register on success) to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// If the token is invalid/expired, bounce back to login
API.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
    }
    return Promise.reject(error);
  }
);

export default API;

/* =========================================================
   AUTH  (components/Login.jsx, components/Register.jsx call
   API.post(...) directly - nothing extra needed here)
========================================================= */
export const forgotPassword = (email) => API.post("/users/forgot-password", { email }).then((r) => r.data);
export const resetPassword = ({ email, code, newPassword }) =>
  API.post("/users/reset-password", { email, code, newPassword }).then((r) => r.data);

/* =========================================================
   RECIPES
========================================================= */
export const getRecipes = (params) => API.get("/recipes", { params }).then((r) => r.data);
export const getRecipeCountries = () => API.get("/recipes/by-country").then((r) => r.data);
export const getRecipeById = (id) => API.get(`/recipes/${id}`).then((r) => r.data);

/* =========================================================
   SAVED RECIPES
========================================================= */
export const getSavedRecipes = () => API.get("/saved-recipes").then((r) => r.data);
export const saveRecipe = (recipeId) => API.post("/saved-recipes", { recipeId }).then((r) => r.data);
export const unsaveRecipe = (recipeId) => API.delete(`/saved-recipes/${recipeId}`).then((r) => r.data);

/* =========================================================
   RECIPE REQUESTS  (dashboard/AddRecipe.jsx uses API.post directly)
========================================================= */
export const getUserRecipeRequests = () => API.get("/recipe-request/mine").then((r) => r.data);
export const getAllRecipeRequestsAdmin = () => API.get("/recipe-request").then((r) => r.data);
export const approveRecipeRequestAdmin = (id) => API.post(`/recipe-request/${id}/approve`).then((r) => r.data);
export const rejectRecipeRequestAdmin = (id) => API.post(`/recipe-request/${id}/reject`).then((r) => r.data);
export const updateRecipeRequestAdmin = (id, fields) => API.put(`/recipe-request/${id}`, fields).then((r) => r.data);

/* =========================================================
   RESTAURANTS
========================================================= */
export const getRestaurants = () => API.get("/restaurants").then((r) => r.data);
export const getRestaurantById = (id) => API.get(`/restaurants/${id}`).then((r) => r.data);
export const getMyRestaurants = () => API.get("/restaurants/owner/mine").then((r) => r.data);

export const createRestaurant = (formData) =>
  API.post("/restaurants", formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);

export const updateRestaurant = (id, formData) =>
  API.put(`/restaurants/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);

export const getGalleryImages = (restaurantId) => API.get(`/restaurants/${restaurantId}/images`).then((r) => r.data);

export const addGalleryImage = (restaurantId, formData) =>
  API.post(`/restaurants/${restaurantId}/images`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }).then((r) => r.data);

export const deleteGalleryImage = (imageId) => API.delete(`/restaurants/images/${imageId}`).then((r) => r.data);

/* =========================================================
   PER-RESTAURANT CAMPAY (direct-to-restaurant payments)
========================================================= */
export const getCampayStatus = (restaurantId) => API.get(`/restaurants/${restaurantId}/campay-status`).then((r) => r.data);
export const setCampayCredentials = (restaurantId, credentials) =>
  API.post(`/restaurants/${restaurantId}/campay-credentials`, credentials).then((r) => r.data);

/* =========================================================
   MENUS
========================================================= */
export const getMenus = (restaurantId) => API.get(`/menus/${restaurantId}`).then((r) => r.data);

export const createMenu = (formData) =>
  API.post("/menus", formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);

export const updateMenu = (id, formData) =>
  API.put(`/menus/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } }).then((r) => r.data);

export const deleteMenu = (id) => API.delete(`/menus/${id}`).then((r) => r.data);

/* =========================================================
   REVIEWS  (OwnerDashboard uses api.get("/reviews/owner") directly)
========================================================= */
export const getReviews = (restaurantId) => API.get(`/reviews/${restaurantId}`).then((r) => r.data);
export const createReview = (payload) => API.post("/reviews", payload).then((r) => r.data);

/* =========================================================
   FAVORITES
========================================================= */
export const getFavorites = () => API.get("/favorites").then((r) => r.data);
export const addFavorite = (restaurantId) => API.post("/favorites", { restaurantId }).then((r) => r.data);
export const removeFavorite = (favoriteId) => API.delete(`/favorites/${favoriteId}`).then((r) => r.data);

/* =========================================================
   OWNER REQUESTS  (become-a-restaurant-owner flow)
========================================================= */
export const requestOwner = (payload) => API.post("/owner-request", payload).then((r) => r.data);
export const getOwnerRequestsAdmin = (status) =>
  API.get("/admin/owner-requests", { params: status ? { status } : undefined }).then((r) => r.data);
export const approveOwnerRequestAdmin = (id, reason) =>
  API.post(`/admin/owner-requests/${id}/approve`, { reason }).then((r) => r.data);
export const rejectOwnerRequestAdmin = (id, reason) =>
  API.post(`/admin/owner-requests/${id}/reject`, { reason }).then((r) => r.data);

/* =========================================================
   ADMIN
========================================================= */
export const getAdminOverview = () => API.get("/admin/overview").then((r) => r.data);
export const getAdminUsers = () => API.get("/admin/users").then((r) => r.data);
export const updateUserStatus = (id, status) => API.put(`/admin/users/${id}/status`, { status }).then((r) => r.data);

/* =========================================================
   DASHBOARD
========================================================= */
export const getDashboardStats = () => API.get("/dashboard").then((r) => r.data);

/* =========================================================
   NOTIFICATIONS
========================================================= */
export const getNotifications = () => API.get("/notifications").then((r) => r.data);
export const markNotificationRead = (id) => API.put(`/notifications/${id}/read`).then((r) => r.data);
export const getOwnerNotifications = () => API.get("/notifications/owner").then((r) => r.data);
export const markOwnerNotificationRead = (id) => API.put(`/notifications/owner/${id}/read`).then((r) => r.data);

/* =========================================================
   PROFILE
========================================================= */
export const getProfile = () => API.get("/profile").then((r) => r.data);
export const updateProfile = (payload) => API.put("/profile", payload).then((r) => r.data);

/* =========================================================
   REMINDERS
========================================================= */
export const getReminderPreferences = () => API.get("/reminders").then((r) => r.data);
export const updateReminderPreferences = (payload) => API.put("/reminders", payload).then((r) => r.data);

/* =========================================================
   AI ASSISTANT
========================================================= */
export const getChatMessages = () => API.get("/ai-chat").then((r) => r.data);
export const sendChatMessage = (message) => {
  const lang = (typeof localStorage !== "undefined" && localStorage.getItem("appLanguage")) || "en";
  return API.post("/ai-chat", { message, lang }).then((r) => r.data);
};
export const deleteChatMessage = (id) => API.delete(`/ai-chat/${id}`).then((r) => r.data);
export const clearChat = () => API.delete("/ai-chat/clear").then((r) => r.data);

/* =========================================================
   ORDERS
========================================================= */
export const getMyOrders = () => API.get("/orders/me").then((r) => r.data);
export const getOwnerOrders = () => API.get("/orders/owner").then((r) => r.data);
export const getOwnerBalance = () => API.get("/orders/owner/balance").then((r) => r.data);
export const getAllOrdersAdmin = () => API.get("/orders/admin").then((r) => r.data);
export const updateOrderStatus = (id, status, estimatedDeliveryMinutes) =>
  API.put(`/orders/${id}/status`, { status, estimatedDeliveryMinutes }).then((r) => r.data);
export const confirmOrderDelivery = (id) => API.post(`/orders/${id}/confirm-delivery`).then((r) => r.data);
export const reportOrderProblem = (id, reason) => API.post(`/orders/${id}/report-problem`, { reason }).then((r) => r.data);

export const getSettlementSummary = () => API.get("/orders/admin/settlement").then((r) => r.data);
export const getUnsettledOrdersForRestaurant = (restaurantId) =>
  API.get(`/orders/admin/settlement/${restaurantId}`).then((r) => r.data);
export const settleRestaurantOrders = (restaurantId) =>
  API.post(`/orders/admin/settlement/${restaurantId}/settle`).then((r) => r.data);

// Downloads the PDF receipt via a blob (needs the auth header, so a plain
// <a href> won't work) and triggers a browser save-as.
export const downloadOrderReceipt = async (orderId) => {
  const res = await API.get(`/orders/${orderId}/receipt`, { responseType: "blob" });
  const url = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `receipt-order-${orderId}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

/* =========================================================
   PAYMENTS (CamPay - Mobile Money)
========================================================= */
// All three return the raw { success, reference, message } body so
// MobileMoneyModal can read res.reference directly.
export const checkoutOrder = (payload) => API.post("/payments/order/checkout", payload).then((r) => r.data);

export const getAiSubscriptionStatus = () => API.get("/payments/ai-subscription/status").then((r) => r.data);
export const createAiCheckoutSession = (phone) =>
  API.post("/payments/ai-subscription/checkout", { phone }).then((r) => r.data);

export const getOwnerSubscriptionStatus = () => API.get("/payments/owner-subscription/status").then((r) => r.data);
export const createOwnerCheckoutSession = (phone) =>
  API.post("/payments/owner-subscription/checkout", { phone }).then((r) => r.data);

export const getPaymentStatus = (reference) => API.get(`/payments/status/${reference}`).then((r) => r.data);
