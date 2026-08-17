import fs from "fs";
import path from "path";
import mongoose from "mongoose";
import dotenv from "dotenv";
import csv from "csv-parser";

import Recipe from "./models/Recipe.js";
import indianRecipes from "./data/indianRecipes.js";

dotenv.config();

// =====================================================
// CONFIG
// =====================================================

const CSV_FILE = path.join(
  process.cwd(),
  "data",
  "1M_Final.csv"
);

const MAX_NEW_RECIPES = 25000;

// Keep FALSE.
// Your existing recipes will NOT be deleted.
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
// PARSE CSV LISTS
// =====================================================

const parseList = (value) => {
  if (!value) return [];

  let text = String(value).trim();

  if (!text) return [];

  if (
    text.startsWith("[") &&
    text.endsWith("]")
  ) {
    text = text.slice(1, -1);
  }

  const result = [];

  let current = "";
  let quote = null;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];

    if (
      (char === "'" || char === '"') &&
      quote === null
    ) {
      quote = char;
      continue;
    }

    if (
      char === quote
    ) {
      quote = null;
      continue;
    }

    if (
      char === "," &&
      quote === null
    ) {
      const cleaned = current
        .trim()
        .replace(/^['"]|['"]$/g, "")
        .trim();

      if (cleaned) {
        result.push(cleaned);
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
// IMAGE
// =====================================================

const isValidImageUrl = (url) => {
  if (!url) return false;

  const value = String(url).trim();

  return (
    value.startsWith("http://") ||
    value.startsWith("https://")
  );
};

const getImage = (title, datasetImage) => {
  if (isValidImageUrl(datasetImage)) {
    return String(datasetImage).trim();
  }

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

const detectMealType = (value) => {
  const text = normalizeText(value);

  if (text.includes("breakfast")) {
    return "Breakfast";
  }

  if (text.includes("lunch")) {
    return "Lunch";
  }

  if (text.includes("dinner")) {
    return "Dinner";
  }

  if (
    text.includes("snack") ||
    text.includes("appetizer")
  ) {
    return "Snack";
  }

  if (text.includes("dessert")) {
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
  if (
    ingredients.length <= 8 &&
    instructions.length <= 6
  ) {
    return "Easy";
  }

  if (
    ingredients.length <= 15 &&
    instructions.length <= 12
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
// ADD CURATED INDIAN RECIPES
// =====================================================

const addIndianRecipes = async () => {
  console.log("");
  console.log(
    "Adding curated Indian recipes..."
  );

  let added = 0;
  let skipped = 0;

  for (const recipe of indianRecipes) {
    const exists = await Recipe.findOne({
      title: recipe.title,
    });

    if (exists) {
      skipped++;
      continue;
    }

    const normalizedIngredients =
      recipe.ingredients.map(
        (ingredient) =>
          normalizeText(ingredient)
      );

    await Recipe.create({
      ...recipe,
      normalizedIngredients,
    });

    added++;
  }

  console.log(
    `Indian recipes added: ${added}`
  );

  console.log(
    `Indian recipes already existed: ${skipped}`
  );
};

// =====================================================
// IMPORT CSV
// =====================================================

const importCSVRecipes = async () => {
  if (!fs.existsSync(CSV_FILE)) {
    console.log("");
    console.log(
      `CSV not found: ${CSV_FILE}`
    );

    console.log(
      "Skipping CSV import."
    );

    return;
  }

  console.log("");
  console.log(
    "Reading CSV recipes..."
  );

  const existingRecipes = await Recipe.find(
    {},
    { title: 1 }
  ).lean();

  const existingTitles = new Set(
    existingRecipes.map((recipe) =>
      normalizeText(recipe.title)
    )
  );

  let processed = 0;
  let imported = 0;
  let duplicates = 0;
  let skipped = 0;

  let batch = [];

  const insertBatch = async () => {
    if (!batch.length) return;

    try {
      await Recipe.insertMany(
        batch,
        {
          ordered: false,
        }
      );
    } catch (error) {
      console.log(
        "Some recipes in the batch were skipped."
      );
    }

    batch = [];
  };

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
            if (
              imported >=
              MAX_NEW_RECIPES
            ) {
              stream.destroy();

              await insertBatch();

              resolve();

              return;
            }

            processed++;

            // ---------------------------------------------
            // TITLE
            // ---------------------------------------------

            const title = cleanTitle(
              row.title
            );

            if (!title) {
              skipped++;
              stream.resume();
              return;
            }

            const normalizedTitle =
              normalizeText(title);

            // ---------------------------------------------
            // DUPLICATE
            // ---------------------------------------------

            if (
              existingTitles.has(
                normalizedTitle
              )
            ) {
              duplicates++;
              stream.resume();
              return;
            }

            // ---------------------------------------------
            // INGREDIENTS
            // ---------------------------------------------

            const ingredients =
              parseList(
                row.ingredients
              );

            const nerIngredients =
              parseList(row.NER);

            const finalIngredients =
              nerIngredients.length
                ? nerIngredients
                : ingredients;

            if (
              finalIngredients.length === 0
            ) {
              skipped++;
              stream.resume();
              return;
            }

            // ---------------------------------------------
            // INSTRUCTIONS
            // ---------------------------------------------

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

            // ---------------------------------------------
            // CATEGORY
            // ---------------------------------------------

            const category =
              detectCategory(
                row.primary_classification,
                row.secondary_classification,
                finalIngredients
              );

            // ---------------------------------------------
            // MEAL TYPE
            // ---------------------------------------------

            const mealType =
              detectMealType(
                row.meal_type
              );

            // ---------------------------------------------
            // TAGS
            // ---------------------------------------------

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
              tags.push(
                ...parseList(
                  row.secondary_classification
                )
              );
            }

            // ---------------------------------------------
            // RECIPE
            // ---------------------------------------------

            const recipe = {
              title,

              image: getImage(
                title,
                row.image1
              ),

              description:
                `${title} recipe with ${finalIngredients
                  .slice(0, 5)
                  .join(", ")}.`,

              cuisine:
                "International",

              category,

              mealType,

              difficulty:
                detectDifficulty(
                  finalIngredients,
                  instructions
                ),

              cookTime: 30,

              servings: 2,

              ingredients:
                finalIngredients,

              normalizedIngredients:
                finalIngredients.map(
                  (ingredient) =>
                    normalizeText(
                      ingredient
                    )
                ),

              tags,

              instructions,

              nutrition: {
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
              },
            };

            batch.push(recipe);

            existingTitles.add(
              normalizedTitle
            );

            imported++;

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

  console.log("");
  console.log(
    "CSV import completed."
  );

  console.log(
    `CSV rows processed: ${processed}`
  );

  console.log(
    `CSV recipes imported: ${imported}`
  );

  console.log(
    `CSV duplicates skipped: ${duplicates}`
  );

  console.log(
    `CSV invalid recipes skipped: ${skipped}`
  );
};

// =====================================================
// MAIN
// =====================================================

const seedRecipes = async () => {
  try {
    console.log(
      "======================================"
    );

    console.log(
      "      RECIPEVAULT DATABASE SEED"
    );

    console.log(
      "======================================"
    );

    console.log(
      "Connecting to MongoDB..."
    );

    await mongoose.connect(
      process.env.MONGO_URI
    );

    console.log(
      "MongoDB connected."
    );

    // -------------------------------------------------
    // OPTIONAL CLEAR
    // -------------------------------------------------

    if (CLEAR_EXISTING_DATA) {
      console.log(
        "WARNING: deleting all recipes..."
      );

      await Recipe.deleteMany({});

      console.log(
        "All recipes deleted."
      );
    }

    // -------------------------------------------------
    // CSV
    // -------------------------------------------------

    await importCSVRecipes();

    // -------------------------------------------------
    // INDIAN RECIPES
    // -------------------------------------------------

    await addIndianRecipes();

    // -------------------------------------------------
    // FINAL COUNT
    // -------------------------------------------------

    const totalRecipes =
      await Recipe.countDocuments();

    const indianCount =
      await Recipe.countDocuments({
        cuisine: "Indian",
      });

    console.log("");
    console.log(
      "======================================"
    );

    console.log(
      "        DATABASE SEED COMPLETE"
    );

    console.log(
      "======================================"
    );

    console.log(
      `Total recipes: ${totalRecipes}`
    );

    console.log(
      `Indian recipes: ${indianCount}`
    );

    console.log(
      "======================================"
    );

    await mongoose.connection.close();

    console.log(
      "MongoDB connection closed."
    );

    process.exit(0);
  } catch (error) {
    console.error("");
    console.error(
      "Recipe seeding failed:"
    );
    console.error(error);

    try {
      await mongoose.connection.close();
    } catch {}

    process.exit(1);
  }
};

seedRecipes();