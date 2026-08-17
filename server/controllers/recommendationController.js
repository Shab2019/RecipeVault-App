import User from "../models/User.js";
import Recipe from "../models/Recipe.js";

// ======================================================
// GET PERSONALIZED RECOMMENDATIONS
// GET /api/recommendations
// ======================================================

export const getRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;

    // --------------------------------------------------
    // Get user with favorite recipes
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
    // Get all recipes
    // --------------------------------------------------

    const recipes = await Recipe.find().lean();

    if (!recipes.length) {
      return res.status(200).json({
        success: true,
        recommendations: [],
      });
    }

    // --------------------------------------------------
    // Favorite recipes
    // --------------------------------------------------

    const favoriteRecipes = Array.isArray(user.favorites)
      ? user.favorites
      : [];

    const favoriteIds = new Set(
      favoriteRecipes.map((recipe) =>
        recipe._id.toString()
      )
    );

    // --------------------------------------------------
    // Extract user preferences from favorites
    // --------------------------------------------------

    const preferredCuisines = {};
    const preferredCategories = {};
    const preferredMealTypes = {};
    const preferredDifficulties = {};
    const preferredTags = {};

    favoriteRecipes.forEach((recipe) => {
      if (recipe.cuisine) {
        preferredCuisines[recipe.cuisine] =
          (preferredCuisines[recipe.cuisine] || 0) + 1;
      }

      if (recipe.category) {
        preferredCategories[recipe.category] =
          (preferredCategories[recipe.category] || 0) + 1;
      }

      if (recipe.mealType) {
        preferredMealTypes[recipe.mealType] =
          (preferredMealTypes[recipe.mealType] || 0) + 1;
      }

      if (recipe.difficulty) {
        preferredDifficulties[recipe.difficulty] =
          (preferredDifficulties[recipe.difficulty] || 0) + 1;
      }

      if (Array.isArray(recipe.tags)) {
        recipe.tags.forEach((tag) => {
          preferredTags[tag] =
            (preferredTags[tag] || 0) + 1;
        });
      }
    });

    // --------------------------------------------------
    // Helper
    // --------------------------------------------------

    const getWeight = (object, value) => {
      if (!value) return 0;

      return object[value] || 0;
    };

    // --------------------------------------------------
    // Score recipes
    // --------------------------------------------------

    const scoredRecipes = recipes
      .filter(
        (recipe) =>
          !favoriteIds.has(recipe._id.toString())
      )
      .map((recipe) => {
        let score = 0;

        // Cuisine preference
        score +=
          getWeight(
            preferredCuisines,
            recipe.cuisine
          ) * 30;

        // Category preference
        score +=
          getWeight(
            preferredCategories,
            recipe.category
          ) * 20;

        // Meal type preference
        score +=
          getWeight(
            preferredMealTypes,
            recipe.mealType
          ) * 20;

        // Difficulty preference
        score +=
          getWeight(
            preferredDifficulties,
            recipe.difficulty
          ) * 10;

        // Tags
        if (Array.isArray(recipe.tags)) {
          recipe.tags.forEach((tag) => {
            score +=
              getWeight(
                preferredTags,
                tag
              ) * 5;
          });
        }

        return {
          ...recipe,
          recommendationScore: score,
        };
      });

    // --------------------------------------------------
    // Sort highest score first
    // --------------------------------------------------

    scoredRecipes.sort(
      (a, b) =>
        b.recommendationScore -
        a.recommendationScore
    );

    // --------------------------------------------------
    // Return top recommendations
    // --------------------------------------------------

    const recommendations =
      scoredRecipes.slice(0, 12);

    res.status(200).json({
      success: true,
      recommendations,
      basedOnFavorites:
        favoriteRecipes.length,
    });
  } catch (error) {
    console.error(
      "Recommendation error:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Server error while generating recommendations",
    });
  }
};