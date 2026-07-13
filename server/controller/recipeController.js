const Recipe = require("../model/recipeModel");
const Ingredient = require("../model/ingredientModel");

const BASE_URL = "http://localhost:5000";

exports.getRecipes = async (req, res) => {
  try {
    const recipes = await Recipe.getAllRecipes({
      country: req.query.country || null,
    });

    const updated = recipes.map(r => ({
      ...r,
      country: r.country || "International",
      image: r.image ? `${BASE_URL}${r.image}` : null
    }));

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRecipesByCountry = async (_req, res) => {
  try {
    const rows = await Recipe.getRecipesGroupedByCountry();
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getRecipeDetails = async (req, res) => {
  try {
    const id = req.params.id;

    const recipe = await Recipe.getRecipeById(id);

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const ingredients = await Ingredient.getIngredientsByRecipeId(id);

    res.json({
      recipe: {
        ...recipe,
        image: recipe.image ? `${BASE_URL}${recipe.image}` : null,
      },
      ingredients: ingredients.map(i => ({
        ...i,
        image: i.image ? `${BASE_URL}${i.image}` : null,
      }))
    });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};