import express from "express";

import {
  getKitchenInventory,
  addKitchenIngredient,
  removeKitchenIngredient,
} from "../controllers/kitchenController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// GET /api/kitchen
router.get(
  "/",
  authMiddleware,
  getKitchenInventory
);

// POST /api/kitchen/ingredient
router.post(
  "/ingredient",
  authMiddleware,
  addKitchenIngredient
);

// DELETE /api/kitchen/ingredient
router.delete(
  "/ingredient",
  authMiddleware,
  removeKitchenIngredient
);

export default router;