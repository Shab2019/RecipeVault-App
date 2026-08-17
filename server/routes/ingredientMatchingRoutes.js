import express from "express";

import {
  matchRecipesFromIngredients,
} from "../controllers/ingredientMatchingController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/match",
  authMiddleware,
  matchRecipesFromIngredients
);

export default router;