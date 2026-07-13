const Menu = require("../model/menumodel");
const Restaurant = require("../model/restaurantmodel");
const { publicPath } = require("../config/upload");


// =====================
// CREATE MENU
// =====================
exports.createMenu = async (req, res) => {

  try {

    const restaurant =
      await Restaurant.getRestaurantById(
        req.body.restaurant_id
      );

    if (!restaurant) {
      return res.status(404).json({
        message: "Restaurant not found"
      });
    }

    // FIX: type-safe comparison
    if (
      Number(restaurant.owner_id) !==
      Number(req.user.id)
    ) {
      return res.status(403).json({
        message:
          "This restaurant does not belong to you"
      });
    }

    const image = req.file
      ? publicPath("menus", req.file.filename)
      : req.body.image || null;

    await Menu.createMenu(
      req.body.restaurant_id,
      req.body.name,
      req.body.description,
      req.body.price,
      image
    );

    res.status(201).json({
      success: true,
      message: "Menu added"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


// =====================
// GET MENUS
// =====================
exports.getMenus = async (req, res) => {

  try {

    const menus =
      await Menu.getMenusByRestaurant(
        req.params.restaurantId
      );

    res.json(menus);

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


// =====================
// UPDATE MENU
// =====================
exports.updateMenu = async (req, res) => {

  try {

    const menu =
      await Menu.getMenuOwner(
        req.params.id
      );

    if (!menu) {
      return res.status(404).json({
        message: "Menu not found"
      });
    }

    if (
      Number(menu.owner_id) !==
      Number(req.user.id)
    ) {
      return res.status(403).json({
        message:
          "You are not allowed to edit this menu"
      });
    }

    // Keep the existing image unless a new file was uploaded
    // or a new image URL was explicitly passed in the body
    const image = req.file
      ? publicPath("menus", req.file.filename)
      : (req.body.image || menu.image);

    await Menu.updateMenu(
      req.params.id,
      req.body.name,
      req.body.description,
      req.body.price,
      image
    );

    res.json({
      success: true,
      message: "Menu updated"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};


// =====================
// DELETE MENU
// =====================
exports.deleteMenu = async (req, res) => {

  try {

    const menu =
      await Menu.getMenuOwner(
        req.params.id
      );

    if (!menu) {
      return res.status(404).json({
        message: "Menu not found"
      });
    }

    if (
      Number(menu.owner_id) !==
      Number(req.user.id)
    ) {
      return res.status(403).json({
        message:
          "You are not allowed to delete this menu"
      });
    }

    await Menu.deleteMenu(
      req.params.id
    );

    res.json({
      success: true,
      message: "Menu deleted"
    });

  } catch (error) {

    res.status(500).json({
      message: error.message
    });

  }
};