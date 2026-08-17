import User from "../models/User.js";

// =====================================================
// GET KITCHEN INVENTORY
// =====================================================

export const getKitchenInventory = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "fridge pantry"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.status(200).json({
      fridge: Array.isArray(user.fridge)
        ? user.fridge
        : [],

      pantry: Array.isArray(user.pantry)
        ? user.pantry
        : [],
    });
  } catch (error) {
    console.error("GET KITCHEN ERROR:", error);

    return res.status(500).json({
      message: error.message || "Server error",
    });
  }
};


// =====================================================
// ADD INGREDIENT
// =====================================================

export const addKitchenIngredient = async (req, res) => {
  try {
    console.log("ADD INGREDIENT BODY:", req.body);
    console.log("AUTH USER:", req.user);

    const { type, name, quantity } = req.body;

    // -------------------------------------------------
    // Validate type
    // -------------------------------------------------

    if (type !== "fridge" && type !== "pantry") {
      return res.status(400).json({
        message: "Type must be fridge or pantry",
      });
    }

    // -------------------------------------------------
    // Validate name
    // -------------------------------------------------

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Ingredient name is required",
      });
    }

    // -------------------------------------------------
    // Find user
    // -------------------------------------------------

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // -------------------------------------------------
    // Make sure arrays exist
    // -------------------------------------------------

    if (!Array.isArray(user.fridge)) {
      user.fridge = [];
    }

    if (!Array.isArray(user.pantry)) {
      user.pantry = [];
    }

    // -------------------------------------------------
    // Normalize ingredient
    // -------------------------------------------------

    const ingredientName = name.trim().toLowerCase();

    const ingredientQuantity =
      quantity !== undefined &&
      quantity !== null
        ? String(quantity).trim()
        : "";

    // -------------------------------------------------
    // Select inventory
    // -------------------------------------------------

    const inventory =
      type === "fridge"
        ? user.fridge
        : user.pantry;

    // -------------------------------------------------
    // Check duplicate
    // -------------------------------------------------

    const alreadyExists = inventory.some((item) => {
      if (!item) return false;

      const existingName =
        typeof item === "string"
          ? item
          : item.name;

      if (!existingName) return false;

      return (
        String(existingName)
          .trim()
          .toLowerCase() === ingredientName
      );
    });

    if (alreadyExists) {
      return res.status(409).json({
        message: "Ingredient already exists",
      });
    }

    // -------------------------------------------------
    // Add ingredient
    // -------------------------------------------------

    inventory.push({
      name: ingredientName,
      quantity: ingredientQuantity,
    });

    // -------------------------------------------------
    // Save user
    // -------------------------------------------------

    await user.save();

    console.log(
      `Added ${ingredientName} to ${type}`
    );

    // -------------------------------------------------
    // Response
    // -------------------------------------------------

    return res.status(201).json({
      message: "Ingredient added successfully",

      inventory: {
        fridge: user.fridge,
        pantry: user.pantry,
      },
    });
  } catch (error) {
    console.error(
      "ADD KITCHEN INGREDIENT ERROR:",
      error
    );

    return res.status(500).json({
      message: error.message || "Server error",
    });
  }
};


// =====================================================
// REMOVE INGREDIENT
// =====================================================

export const removeKitchenIngredient = async (
  req,
  res
) => {
  try {
    const { type, ingredientId } = req.body;

    // -------------------------------------------------
    // Validate
    // -------------------------------------------------

    if (type !== "fridge" && type !== "pantry") {
      return res.status(400).json({
        message: "Type must be fridge or pantry",
      });
    }

    if (!ingredientId) {
      return res.status(400).json({
        message: "Ingredient ID is required",
      });
    }

    // -------------------------------------------------
    // Find user
    // -------------------------------------------------

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // -------------------------------------------------
    // Make sure arrays exist
    // -------------------------------------------------

    if (!Array.isArray(user.fridge)) {
      user.fridge = [];
    }

    if (!Array.isArray(user.pantry)) {
      user.pantry = [];
    }

    // -------------------------------------------------
    // Select inventory
    // -------------------------------------------------

    const inventory =
      type === "fridge"
        ? user.fridge
        : user.pantry;

    // -------------------------------------------------
    // Find ingredient
    // -------------------------------------------------

    const index = inventory.findIndex(
      (item) =>
        item &&
        item._id &&
        item._id.toString() ===
          ingredientId.toString()
    );

    if (index === -1) {
      return res.status(404).json({
        message: "Ingredient not found",
      });
    }

    // -------------------------------------------------
    // Remove
    // -------------------------------------------------

    inventory.splice(index, 1);

    await user.save();

    return res.status(200).json({
      message: "Ingredient removed successfully",

      inventory: {
        fridge: user.fridge,
        pantry: user.pantry,
      },
    });
  } catch (error) {
    console.error(
      "REMOVE KITCHEN INGREDIENT ERROR:",
      error
    );

    return res.status(500).json({
      message: error.message || "Server error",
    });
  }
};