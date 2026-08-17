import express from "express";

import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "../controllers/favoriteController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// ======================================================
// GET USER FAVORITES
// GET /api/favorites
// ======================================================

router.get(
  "/",
  authMiddleware,
  getFavorites
);

// ======================================================
// ADD RECIPE TO FAVORITES
// POST /api/favorites/:recipeId
// ======================================================

router.post(
  "/:recipeId",
  authMiddleware,
  addFavorite
);

// ======================================================
// REMOVE RECIPE FROM FAVORITES
// DELETE /api/favorites/:recipeId
// ======================================================

router.delete(
  "/:recipeId",
  authMiddleware,
  removeFavorite
);

export default router;