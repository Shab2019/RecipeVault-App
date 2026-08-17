import mongoose from "mongoose";
import User from "../models/User.js";
import Recipe from "../models/Recipe.js";

// ======================================================
// ADD RECIPE TO FAVORITES
// POST /api/favorites/:recipeId
// ======================================================
export const addFavorite = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const userId = req.user.id;

    // --------------------------------------------------
    // Validate recipe ID
    // --------------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(recipeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe ID",
      });
    }

    // --------------------------------------------------
    // Check recipe exists
    // --------------------------------------------------

    const recipe = await Recipe.findById(recipeId);

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: "Recipe not found",
      });
    }

    // --------------------------------------------------
    // Find user
    // --------------------------------------------------

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // --------------------------------------------------
    // Check if already favorited
    // --------------------------------------------------

    const alreadyFavorite = user.favorites.some(
      (favoriteId) =>
        favoriteId.toString() === recipeId
    );

    if (alreadyFavorite) {
      return res.status(200).json({
        success: true,
        message: "Recipe is already in favorites",
        isFavorite: true,
        favorites: user.favorites,
      });
    }

    // --------------------------------------------------
    // Add recipe
    // --------------------------------------------------

    user.favorites.push(recipeId);

    await user.save();

    // --------------------------------------------------
    // Response
    // --------------------------------------------------

    res.status(200).json({
      success: true,
      message: "Recipe added to favorites",
      isFavorite: true,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error(
      "Add favorite error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Server error while adding favorite",
    });
  }
};


// ======================================================
// REMOVE RECIPE FROM FAVORITES
// DELETE /api/favorites/:recipeId
// ======================================================
export const removeFavorite = async (req, res) => {
  try {
    const { recipeId } = req.params;
    const userId = req.user.id;

    // --------------------------------------------------
    // Validate recipe ID
    // --------------------------------------------------

    if (!mongoose.Types.ObjectId.isValid(recipeId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid recipe ID",
      });
    }

    // --------------------------------------------------
    // Find user
    // --------------------------------------------------

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // --------------------------------------------------
    // Remove recipe
    // --------------------------------------------------

    user.favorites = user.favorites.filter(
      (favoriteId) =>
        favoriteId.toString() !== recipeId
    );

    await user.save();

    // --------------------------------------------------
    // Response
    // --------------------------------------------------

    res.status(200).json({
      success: true,
      message: "Recipe removed from favorites",
      isFavorite: false,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error(
      "Remove favorite error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Server error while removing favorite",
    });
  }
};


// ======================================================
// GET USER FAVORITES
// GET /api/favorites
// ======================================================
export const getFavorites = async (req, res) => {
  try {
    const userId = req.user.id;

    // --------------------------------------------------
    // Find user and populate recipes
    // --------------------------------------------------

    const user = await User.findById(userId)
      .populate("favorites")
      .lean();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // --------------------------------------------------
    // Response
    // --------------------------------------------------

    res.status(200).json({
      success: true,
      count: user.favorites.length,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error(
      "Get favorites error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Server error while fetching favorites",
    });
  }
};