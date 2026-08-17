import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import csv from "csv-parser";
import Recipe from "./models/Recipe.js";

dotenv.config();

const CSV_FILE = path.join(
  process.cwd(),
  "data",
  "1M_Final.csv"
);

// Start with 25,000 good unique recipes.
// We can increase this later after testing MongoDB storage.
const MAX_NEW_RECIPES = 25000;

// IMPORTANT:
// Keep false because your existing 615 recipes should stay.
const CLEAR_EXISTING_DATA = false;


// =====================================================
// HELPERS
// =====================================================

const normalizeText = (value) => {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
};


const cleanTitle = (value) => {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim();
};


// =====================================================
// PARSE DATASET LISTS
// =====================================================

// Your CSV stores lists like:
//
// ['potato', 'onion', 'tomato']
//
// This parser handles that format.
const parseList = (value) => {
  if (!value) return [];

  let text = String(value).trim();

  if (!text) return [];

  // Remove outer brackets
  if (text.startsWith("[") && text.endsWith("]")) {
    text = text.slice(1, -1);
  }

  const result = [];
  let current = "";
  let quote = null;
  let escaped = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === "\\") {
      current += char;
      escaped = true;
      continue;
    }

    // Start/end quoted item
    if (char === "'" || char === '"') {
      if (quote === null) {
        quote = char;
        continue;
      }

      if (quote === char) {
        quote = null;
        continue;
      }
    }

    // Item separator
    if (char === "," && quote === null) {
      const cleaned = current.trim();

      if (cleaned) {
        result.push(
          cleaned
            .replace(/^['"]|['"]$/g, "")
            .trim()
        );
      }

      current = "";
      continue;
    }

    current += char;
  }

  const finalValue = current
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .trim();

  if (finalValue) {
    result.push(finalValue);
  }

  return result.filter(Boolean);
};


// =====================================================
// IMAGE HANDLING
// =====================================================

// These are curated images for important Indian dishes.
// We use these instead of allowing obviously wrong images.
const curatedImages = {
  "prawn biryani":
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/Prawn_Biryani.jpg",

  "fish tikka":
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/Fish_Tikka.JPG",

  "amritsari fish":
    "https://commons.wikimedia.org/wiki/Special:Redirect/file/Amritsari_Fried_Fish-_Amritsar-Punjab_IMG_04.jpg",
};


// Check whether the dataset has an actual URL.
const isValidImageUrl = (url) => {
  if (!url) return false;

  const value = String(url).trim();

  if (
    !value.startsWith("http://") &&
    !value.startsWith("https://")
  ) {
    return false;
  }

  const invalidWords = [
    "placeholder",
    "no-image",
    "no_image",
    "default-image",
    "default_image",
  ];

  return !invalidWords.some((word) =>
    value.toLowerCase().includes(word)
  );
};


const getImage = (title, datasetImage) => {
  const normalizedTitle = normalizeText(title);

  // First use curated image if we have one.
  if (curatedImages[normalizedTitle]) {
    return curatedImages[normalizedTitle];
  }

  // Otherwise use the dataset image.
  if (isValidImageUrl(datasetImage)) {
    return String(datasetImage).trim();
  }

  // Safe generic fallback.
  // Better than displaying a broken image.
  return `https://placehold.co/900x600?text=${encodeURIComponent(
    title || "Recipe"
  )}`;
};


// =====================================================
// CATEGORY
// =====================================================

const detectCategory = (
  primaryClassification,
  secondaryClassification,
  ingredients
) => {
  const text = normalizeText(
    `${primaryClassification || ""} ${
      secondaryClassification || ""
    } ${ingredients.join(" ")}`
  );

  // Strong non-veg indicators
  const nonVegWords = [
    "chicken",
    "mutton",
    "lamb",
    "beef",
    "pork",
    "fish",
    "prawn",
    "shrimp",
    "crab",
    "lobster",
    "seafood",
    "turkey",
    "duck",
    "anchovy",
    "salmon",
    "tuna",
    "meat",
  ];

  if (
    nonVegWords.some((word) =>
      text.includes(word)
    )
  ) {
    return "Non-Vegetarian";
  }

  // Dataset classification
  if (
    text.includes("vegetarian") ||
    text.includes("vegan")
  ) {
    return "Vegetarian";
  }

  return "Other";
};


// =====================================================
// MEAL TYPE
// =====================================================

const detectMealType = (mealType) => {
  const value = normalizeText(mealType);

  if (value.includes("breakfast")) {
    return "Breakfast";
  }

  if (value.includes("lunch")) {
    return "Lunch";
  }

  if (value.includes("dinner")) {
    return "Dinner";
  }

  if (
    value.includes("snack") ||
    value.includes("appetizer")
  ) {
    return "Snack";
  }

  if (value.includes("dessert")) {
    return "Dessert";
  }

  return "Other";
};


// =====================================================
// DIFFICULTY
// =====================================================

const detectDifficulty = (
  ingredients,
  instructions
) => {
  const ingredientCount = ingredients.length;
  const instructionCount = instructions.length;

  if (
    ingredientCount <= 8 &&
    instructionCount <= 6
  ) {
    return "Easy";
  }

  if (
    ingredientCount <= 15 &&
    instructionCount <= 12
  ) {
    return "Medium";
  }

  return "Hard";
};


// =====================================================
// NUMBER
// =====================================================

const numberOrZero = (value) => {
  const number = Number(value);

  return Number.isFinite(number)
    ? number
    : 0;
};


// =====================================================
// MAIN
// =====================================================

const seedRecipes = async () => {
  try {
    console.log("Connecting to MongoDB...");

    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log("MongoDB connected.");


    // -------------------------------------------------
    // Existing recipes
    // -------------------------------------------------

    const existingRecipes = await Recipe.find(
      {},
      {
        title: 1,
      }
    ).lean();

    const existingTitles = new Set(
      existingRecipes.map((recipe) =>
        normalizeText(recipe.title)
      )
    );

    console.log(
      `Existing recipes: ${existingTitles.size}`
    );


    // -------------------------------------------------
    // Optional clear
    // -------------------------------------------------

    if (CLEAR_EXISTING_DATA) {
      console.log(
        "WARNING: Clearing existing recipes..."
      );

      await Recipe.deleteMany({});

      existingTitles.clear();

      console.log(
        "Existing recipes deleted."
      );
    }


    // -------------------------------------------------
    // Tracking
    // -------------------------------------------------

    const seenTitles = new Set(
      existingTitles
    );

    let processed = 0;
    let imported = 0;
    let duplicates = 0;
    let skipped = 0;
    let missingImages = 0;

    let batch = [];


    // -------------------------------------------------
    // Insert batch
    // -------------------------------------------------

    const insertBatch = async () => {
      if (batch.length === 0) {
        return;
      }

      try {
        await Recipe.insertMany(
          batch,
          {
            ordered: false,
          }
        );
      } catch (error) {
        console.log(
          "Some batch records were skipped:",
          error.message
        );
      }

      batch = [];
    };


    // -------------------------------------------------
    // Read CSV
    // -------------------------------------------------

    await new Promise(
      (resolve, reject) => {
        const stream = fs
          .createReadStream(CSV_FILE)
          .pipe(
            csv({
              mapHeaders: ({
                header,
              }) => header.trim(),
            })
          );


        stream.on(
          "data",
          async (row) => {
            stream.pause();

            try {
              processed++;

              // Stop after our configured limit.
              if (
                imported >=
                MAX_NEW_RECIPES
              ) {
                stream.destroy();

                await insertBatch();

                resolve();

                return;
              }


              // -------------------------------------------------
              // TITLE
              // -------------------------------------------------

              const title =
                cleanTitle(row.title);

              if (!title) {
                skipped++;
                stream.resume();
                return;
              }

              const normalizedTitle =
                normalizeText(title);


              // -------------------------------------------------
              // DUPLICATE
              // -------------------------------------------------

              if (
                seenTitles.has(
                  normalizedTitle
                )
              ) {
                duplicates++;
                stream.resume();
                return;
              }


              // -------------------------------------------------
              // INGREDIENTS
              // -------------------------------------------------

              const ingredients =
                parseList(
                  row.ingredients
                );

              const nerIngredients =
                parseList(row.NER);

              // Prefer NER for matching.
              // Fall back to full ingredients.
              const finalIngredients =
                nerIngredients.length > 0
                  ? nerIngredients
                  : ingredients;


              if (
                finalIngredients.length === 0
              ) {
                skipped++;
                stream.resume();
                return;
              }


              // -------------------------------------------------
              // INSTRUCTIONS
              // -------------------------------------------------

              const instructions =
                parseList(
                  row.instructions
                );


              if (
                instructions.length === 0
              ) {
                skipped++;
                stream.resume();
                return;
              }


              // -------------------------------------------------
              // IMAGE
              // -------------------------------------------------

              if (
                !isValidImageUrl(
                  row.image1
                )
              ) {
                missingImages++;
              }

              const image =
                getImage(
                  title,
                  row.image1
                );


              // -------------------------------------------------
              // CATEGORY
              // -------------------------------------------------

              const category =
                detectCategory(
                  row.primary_classification,
                  row.secondary_classification,
                  finalIngredients
                );


              // -------------------------------------------------
              // MEAL TYPE
              // -------------------------------------------------

              const mealType =
                detectMealType(
                  row.meal_type
                );


              // -------------------------------------------------
              // DIFFICULTY
              // -------------------------------------------------

              const difficulty =
                detectDifficulty(
                  finalIngredients,
                  instructions
                );


              // -------------------------------------------------
              // TAGS
              // -------------------------------------------------

              const tags = [];

              if (
                row.primary_classification
              ) {
                tags.push(
                  String(
                    row.primary_classification
                  ).trim()
                );
              }

              if (
                row.secondary_classification
              ) {
                const secondary =
                  parseList(
                    row.secondary_classification
                  );

                tags.push(
                  ...secondary
                );
              }


              // -------------------------------------------------
              // NUTRITION
              // -------------------------------------------------

              const nutrition = {
                calories:
                  numberOrZero(
                    row.energy_kcal_per_serving
                  ),

                protein:
                  numberOrZero(
                    row.protein_g_per_serving
                  ),

                carbs:
                  numberOrZero(
                    row.carbs_g_per_serving
                  ),

                fat:
                  numberOrZero(
                    row.fat_g_per_serving
                  ),
              };


              // -------------------------------------------------
              // RECIPE
              // -------------------------------------------------

              const recipe = {
                title,

                image,

                description:
                  `${title} recipe with ${finalIngredients
                    .slice(0, 5)
                    .join(", ")}.`,

                cuisine:
                  "International",

                category,

                mealType,

                difficulty,

                // The dataset doesn't reliably provide
                // cook time.
                cookTime: 30,

                servings: 2,

                ingredients:
                  finalIngredients,

                tags,

                instructions,

                nutrition,
              };


              batch.push(recipe);

              seenTitles.add(
                normalizedTitle
              );

              imported++;


              // -------------------------------------------------
              // Insert every 500 recipes
              // -------------------------------------------------

              if (batch.length >= 500) {
                await insertBatch();

                console.log(
                  `Imported: ${imported} | Processed: ${processed}`
                );
              }

            } catch (error) {
              console.error(
                `Row ${processed} skipped:`,
                error.message
              );

              skipped++;
            }

            stream.resume();
          }
        );


        stream.on(
          "end",
          async () => {
            try {
              await insertBatch();
              resolve();
            } catch (error) {
              reject(error);
            }
          }
        );


        stream.on(
          "error",
          (error) => {
            reject(error);
          }
        );
      }
    );


    // -------------------------------------------------
    // RESULTS
    // -------------------------------------------------

    console.log("");
    console.log(
      "======================================"
    );
    console.log(
      "       RECIPE IMPORT COMPLETED"
    );
    console.log(
      "======================================"
    );

    console.log(
      `Rows processed: ${processed}`
    );

    console.log(
      `New recipes imported: ${imported}`
    );

    console.log(
      `Duplicates skipped: ${duplicates}`
    );

    console.log(
      `Invalid recipes skipped: ${skipped}`
    );

    console.log(
      `Missing/bad images handled: ${missingImages}`
    );

    console.log(
      `Maximum configured recipes: ${MAX_NEW_RECIPES}`
    );

    console.log(
      "======================================"
    );


    await mongoose.connection.close();

    console.log(
      "MongoDB connection closed."
    );

  } catch (error) {
    console.error(
      "Recipe import failed:",
      error
    );

    try {
      await mongoose.connection.close();
    } catch {}

    process.exit(1);
  }
};


seedRecipes();