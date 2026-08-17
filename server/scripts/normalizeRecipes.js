import dotenv from "dotenv";
import mongoose from "mongoose";

import Recipe from "../models/Recipe.js";
import {
  normalizeIngredient,
  getIngredientName,
} from "../utils/ingredientNormalizer.js";

dotenv.config();

const run = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log("MongoDB connected.");

    const recipes = await Recipe.find({})
      .select("_id ingredients")
      .lean();

    console.log(
      `Found ${recipes.length} recipes.`
    );

    let updated = 0;

    for (const recipe of recipes) {
      const ingredients =
        Array.isArray(recipe.ingredients)
          ? recipe.ingredients
          : [];

      const normalizedIngredients = [
        ...new Set(
          ingredients
            .map(getIngredientName)
            .map(normalizeIngredient)
            .filter(Boolean)
        ),
      ];

      await Recipe.updateOne(
        { _id: recipe._id },
        {
          $set: {
            normalizedIngredients,
          },
        }
      );

      updated++;

      if (updated % 500 === 0) {
        console.log(
          `Processed ${updated}/${recipes.length}`
        );
      }
    }

    console.log(
      `Finished. Updated ${updated} recipes.`
    );

    await mongoose.disconnect();

    console.log(
      "MongoDB connection closed."
    );
  } catch (error) {
    console.error(
      "Migration failed:",
      error
    );

    await mongoose.disconnect();

    process.exit(1);
  }
};

run();