import express from "express";

import {
  getRecipes,
  getRecipeById,
  searchRecipes,
  getRecipeFilters,
} from "../controllers/recipeController.js";

const router = express.Router();

// GET /api/recipes
router.get("/", getRecipes);

// GET /api/recipes/search
router.get("/search", searchRecipes);

// GET /api/recipes/filters
router.get("/filters", getRecipeFilters);

// IMPORTANT: KEEP THIS LAST
router.get("/:id", getRecipeById);

export default router;