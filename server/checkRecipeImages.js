import "dotenv/config";
import mongoose from "mongoose";
import Recipe from "./models/Recipe.js";

const checkImage = async (url) => {
  if (!url || typeof url !== "string") {
    return false;
  }

  try {
    const response = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    const contentType =
      response.headers.get("content-type") || "";

    return (
      response.ok &&
      contentType.startsWith("image/")
    );
  } catch {
    return false;
  }
};

const run = async () => {
  try {
    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log("MongoDB connected.");

    const recipes = await Recipe.find({})
      .select("_id title image")
      .lean();

    console.log(
      `Checking ${recipes.length} recipe images...`
    );

    const badImages = [];

    let checked = 0;

    for (const recipe of recipes) {
      checked++;

      const valid = await checkImage(
        recipe.image
      );

      if (!valid) {
        badImages.push({
          _id: recipe._id,
          title: recipe.title,
          image: recipe.image || "",
        });
      }

      if (checked % 100 === 0) {
        console.log(
          `Checked ${checked}/${recipes.length}`
        );
      }
    }

    console.log("\n==============================");
    console.log("IMAGE CHECK COMPLETED");
    console.log("==============================");

    console.log(
      `Total recipes: ${recipes.length}`
    );

    console.log(
      `Bad/missing images: ${badImages.length}`
    );

    console.log(
      `Valid images: ${
        recipes.length - badImages.length
      }`
    );

    console.log("\nBad images:");

    badImages
      .slice(0, 100)
      .forEach((recipe, index) => {
        console.log(
          `${index + 1}. ${recipe.title}`
        );

        console.log(
          `   ID: ${recipe._id}`
        );

        console.log(
          `   Image: ${recipe.image || "NONE"}`
        );
      });

    await mongoose.connection.close();

    console.log(
      "\nMongoDB connection closed."
    );
  } catch (error) {
    console.error(
      "Image check failed:",
      error
    );

    process.exit(1);
  }
};

run();