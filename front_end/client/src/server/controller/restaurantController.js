const Restaurant = require("../model/restaurantmodel");
const { publicPath } = require("../config/upload");
const campay = require("../config/campay");

exports.createRestaurant = async (req, res) => {
  try {
    const image = req.file ? publicPath("restaurants", req.file.filename) : req.body.image || null;

    const restaurant = {
      owner_id: req.user.id,
      name: req.body.name,
      description: req.body.description,
      address: req.body.address,
      phone: req.body.phone,
      image,
      latitude: req.body.latitude || null,
      longitude: req.body.longitude || null,
    };

    const result = await Restaurant.createRestaurant(restaurant);

    res.status(201).json({
      success: true,
      message: "Restaurant created successfully",
      data: { id: result.insertId },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.getAllRestaurants();

    res.status(200).json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.getRestaurantById(req.params.id);

    res.status(200).json({
      success: true,
      data: restaurant,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET /api/restaurants/owner/mine
exports.getMyRestaurants = async (req, res) => {
  try {
    const restaurants = await Restaurant.getRestaurantsByOwner(req.user.id);

    res.status(200).json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// PUT /api/restaurants/:id  (owner only, partial update, optional image upload)
exports.updateRestaurant = async (req, res) => {
  try {
    const fields = {
      name: req.body.name,
      description: req.body.description,
      address: req.body.address,
      phone: req.body.phone,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
    };

    if (req.file) {
      fields.image = publicPath("restaurants", req.file.filename);
    }

    const updated = await Restaurant.updateRestaurant(req.params.id, req.user.id, fields);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found or you don't own it",
      });
    }

    res.status(200).json({ success: true, message: "Restaurant updated" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/restaurants/:id/images  (owner only, gallery upload)
exports.addGalleryImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No image file provided" });
    }

    const restaurant = await Restaurant.getRestaurantById(req.params.id);

    if (!restaurant || Number(restaurant.owner_id) !== Number(req.user.id)) {
      return res.status(403).json({ success: false, message: "This restaurant does not belong to you" });
    }

    const imagePath = publicPath("restaurants", req.file.filename);
    const id = await Restaurant.addRestaurantImage(req.params.id, imagePath);

    res.status(201).json({ success: true, data: { id, image: imagePath } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/restaurants/:id/images
exports.getGalleryImages = async (req, res) => {
  try {
    const images = await Restaurant.getRestaurantImages(req.params.id);
    res.status(200).json({ success: true, data: images });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/restaurants/images/:imageId
exports.deleteGalleryImage = async (req, res) => {
  try {
    const deleted = await Restaurant.deleteRestaurantImage(req.params.imageId, req.user.id);

    if (!deleted) {
      return res.status(404).json({ success: false, message: "Image not found or not yours" });
    }

    res.status(200).json({ success: true, message: "Image deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/restaurants/:id/campay-status  (owner only)
// Whether this restaurant has its own CamPay account set up yet - used
// by the "Payment Setup" screen and to warn the owner if orders can't
// be accepted until they configure it.
exports.getCampayStatus = async (req, res) => {
  try {
    const status = await Restaurant.getCampayStatus(req.params.id, req.user.id);

    if (!status) {
      return res.status(404).json({ success: false, message: "Restaurant not found or you don't own it" });
    }

    return res.status(200).json({ success: true, data: { ...status, isSimulated: campay.isSimulated } });
  } catch (error) {
    if (error.code === "MIGRATION_NOT_RUN") {
      return res.status(503).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/restaurants/:id/campay-credentials  (owner only)
// { username, password } - the restaurant's OWN CamPay app credentials.
// Verified against CamPay before saving (skipped entirely in simulation
// mode, where any input is accepted so the whole flow can be tested
// without a real account).
exports.setCampayCredentials = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ success: false, message: "CamPay username and password are both required." });
    }

    // Confirm ownership before doing anything else (including the
    // network call to verify credentials) - no point verifying
    // credentials for a restaurant this user doesn't even own.
    const restaurant = await Restaurant.getRestaurantById(req.params.id);
    if (!restaurant || Number(restaurant.owner_id) !== Number(req.user.id)) {
      return res.status(403).json({ success: false, message: "This restaurant does not belong to you" });
    }

    const valid = await campay.verifyCredentials({ username, password });
    if (!valid) {
      return res.status(400).json({
        success: false,
        message: "Those CamPay credentials don't look valid - double check them and try again.",
      });
    }

    const saved = await Restaurant.setCampayCredentials(req.params.id, req.user.id, { username, password });

    if (!saved) {
      return res.status(404).json({ success: false, message: "Restaurant not found or you don't own it" });
    }

    return res.status(200).json({
      success: true,
      message: campay.isSimulated
        ? "Saved (simulation mode - no real CamPay account was actually checked)."
        : "CamPay account connected! This restaurant can now accept orders.",
    });
  } catch (error) {
    if (error.code === "MIGRATION_NOT_RUN") {
      return res.status(503).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message });
  }
};
