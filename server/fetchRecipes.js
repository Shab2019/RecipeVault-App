import fs from "fs/promises";
import path from "path";

const API_BASE =
  "https://www.themealdb.com/api/json/v1/1";

const TARGET_RECIPES = 520;

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

const fetchJSON = async (url) => {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`
    );
  }

  return response.json();
};

// ----------------------------------------------------
// Get meals from a category
// ----------------------------------------------------

const getMealsByCategory = async (category) => {
  const data = await fetchJSON(
    `${API_BASE}/filter.php?c=${encodeURIComponent(category)}`
  );

  return data.meals || [];
};

// ----------------------------------------------------
// Get complete meal information
// ----------------------------------------------------

const getMealDetails = async (id) => {
  const data = await fetchJSON(
    `${API_BASE}/lookup.php?i=${id}`
  );

  return data.meals?.[0] || null;
};

// ----------------------------------------------------
// Convert TheMealDB recipe to our RecipeVault schema
// ----------------------------------------------------

const transformRecipe = (meal) => {
  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim()) {
      const cleanedIngredient = ingredient.trim();

      const cleanedMeasure =
        measure?.trim() || "";

      ingredients.push(
        cleanedMeasure
          ? `${cleanedMeasure} ${cleanedIngredient}`
          : cleanedIngredient
      );
    }
  }

  const instructions = meal.strInstructions
    ? meal.strInstructions
        .split(/\r?\n/)
        .map((step) => step.trim())
        .filter(Boolean)
    : [];

  const title = meal.strMeal?.trim() || "Untitled Recipe";

  const category =
    meal.strCategory?.trim() || "Main Course";

  const cuisine =
    meal.strArea?.trim() || "International";

  const tags = meal.strTags
    ? meal.strTags
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    : [];

  // Add useful tags based on category/cuisine
  tags.push(category.toLowerCase());
  tags.push(cuisine.toLowerCase());

  return {
    title,

    image:
      meal.strMealThumb ||
      "https://www.themealdb.com/images/media/meals/1525873040.jpg",

    description:
      `${title} is a ${cuisine.toLowerCase()} recipe ` +
      `that is perfect for exploring new flavors at home.`,

    cuisine,

    category,

    mealType: getMealType(category),

    difficulty: getDifficulty(
      ingredients.length,
      instructions.length
    ),

    cookTime: estimateCookTime(
      ingredients.length,
      instructions.length
    ),

    servings: 4,

    ingredients,

    tags: [...new Set(tags)],

    instructions,

    nutrition: {
      calories: null,
      protein: null,
      carbs: null,
      fat: null,
    },
  };
};

// ----------------------------------------------------
// Estimate meal type
// ----------------------------------------------------

const getMealType = (category) => {
  const value = category.toLowerCase();

  if (
    value.includes("breakfast") ||
    value.includes("pancake")
  ) {
    return "Breakfast";
  }

  if (
    value.includes("dessert") ||
    value.includes("cake") ||
    value.includes("sweet")
  ) {
    return "Dessert";
  }

  if (
    value.includes("starter") ||
    value.includes("side")
  ) {
    return "Starter";
  }

  if (value.includes("salad")) {
    return "Lunch";
  }

  return "Dinner";
};

// ----------------------------------------------------
// Estimate difficulty
// ----------------------------------------------------

const getDifficulty = (
  ingredientCount,
  instructionCount
) => {
  const complexity =
    ingredientCount + instructionCount;

  if (complexity <= 10) {
    return "Easy";
  }

  if (complexity <= 20) {
    return "Medium";
  }

  return "Hard";
};

// ----------------------------------------------------
// Estimate cooking time
// ----------------------------------------------------

const estimateCookTime = (
  ingredientCount,
  instructionCount
) => {
  const estimated =
    15 +
    ingredientCount * 2 +
    instructionCount * 3;

  return Math.min(Math.max(estimated, 15), 120);
};

// ----------------------------------------------------
// Main function
// ----------------------------------------------------

const fetchRecipes = async () => {
  try {
    console.log("🍳 Starting RecipeVault dataset builder...");
    console.log(
      `🎯 Target recipes: ${TARGET_RECIPES}`
    );

    // ------------------------------------------------
    // Get categories
    // ------------------------------------------------

    const categoryData = await fetchJSON(
      `${API_BASE}/categories.php`
    );

    const categories =
      categoryData.categories || [];

    console.log(
      `📚 Found ${categories.length} categories`
    );

    // ------------------------------------------------
    // Collect unique meal IDs
    // ------------------------------------------------

    const mealMap = new Map();

    for (const category of categories) {
      console.log(
        `🔎 Loading category: ${category.strCategory}`
      );

      const meals = await getMealsByCategory(
        category.strCategory
      );

      for (const meal of meals) {
        if (!mealMap.has(meal.idMeal)) {
          mealMap.set(meal.idMeal, meal);
        }
      }

      console.log(
        `   Total unique meals: ${mealMap.size}`
      );

      if (mealMap.size >= TARGET_RECIPES) {
        break;
      }

      await sleep(150);
    }

    const mealList = Array.from(
      mealMap.values()
    ).slice(0, TARGET_RECIPES);

    console.log(
      `\n✅ Collected ${mealList.length} unique recipes`
    );

    // ------------------------------------------------
    // Fetch detailed recipes
    // ------------------------------------------------

    const recipes = [];

    for (let i = 0; i < mealList.length; i++) {
      const meal = mealList[i];

      console.log(
        `🍽️ [${i + 1}/${mealList.length}] ${meal.strMeal}`
      );

      try {
        const details = await getMealDetails(
          meal.idMeal
        );

        if (details) {
          recipes.push(
            transformRecipe(details)
          );
        }

        // Small delay so we don't hammer the API
        await sleep(120);
      } catch (error) {
        console.error(
          `⚠️ Failed: ${meal.strMeal}`,
          error.message
        );
      }
    }

    console.log(
      `\n🎉 Successfully processed ${recipes.length} recipes`
    );

    // ------------------------------------------------
    // Save JSON
    // ------------------------------------------------

    const dataDirectory = path.join(
      process.cwd(),
      "data"
    );

    await fs.mkdir(dataDirectory, {
      recursive: true,
    });

    const outputPath = path.join(
      dataDirectory,
      "recipes.json"
    );

    await fs.writeFile(
      outputPath,
      JSON.stringify(recipes, null, 2),
      "utf-8"
    );

    console.log(
      `\n💾 Saved recipes to:`
    );

    console.log(outputPath);

    console.log(
      `\n🍴 RecipeVault dataset ready!`
    );

    console.log(
      `📊 Total recipes: ${recipes.length}`
    );
  } catch (error) {
    console.error(
      "\n❌ Dataset generation failed:"
    );

    console.error(error);

    process.exit(1);
  }
};

fetchRecipes();