import mongoose from "mongoose";

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    cuisine: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    mealType: {
      type: String,
      required: true,
      trim: true,
    },

    difficulty: {
      type: String,
      enum: ["Easy", "Medium", "Hard"],
      default: "Easy",
    },

    cookTime: {
      type: Number,
      required: true,
    },

    servings: {
      type: Number,
      required: true,
    },

    // Original ingredients
    ingredients: {
      type: [String],
      default: [],
    },

    // Normalized ingredients used for matching
    normalizedIngredients: {
      type: [String],
      default: [],
      index: true,
    },

    tags: {
      type: [String],
      default: [],
    },

    instructions: {
      type: [String],
      default: [],
    },

    nutrition: {
      calories: {
        type: Number,
        default: 0,
      },

      protein: {
        type: Number,
        default: 0,
      },

      carbs: {
        type: Number,
        default: 0,
      },

      fat: {
        type: Number,
        default: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

const Recipe =
  mongoose.models.Recipe ||
  mongoose.model("Recipe", recipeSchema);

export default Recipe;