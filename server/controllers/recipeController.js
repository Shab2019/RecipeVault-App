import Recipe from "../models/Recipe.js";

// =====================================================
// NORMALIZE TEXT
// =====================================================

const normalizeText = (value) => {
  if (value === null || value === undefined) {
    return "";
  }

  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ");
};

// =====================================================
// NORMALIZE INGREDIENT
// =====================================================

const normalizeIngredient = (value) => {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return normalizeText(value);
  }

  if (typeof value === "object") {
    return normalizeIngredient(
      value.name ||
        value.ingredient ||
        value.title ||
        value.original ||
        ""
    );
  }

  return "";
};

// =====================================================
// GET RECIPE INGREDIENTS
// =====================================================

const getRecipeIngredients = (recipe) => {
  const ingredients = recipe.ingredients || [];

  if (!Array.isArray(ingredients)) {
    return [];
  }

  return ingredients
    .map((ingredient) =>
      normalizeIngredient(ingredient)
    )
    .filter(Boolean);
};

// =====================================================
// GET ALL RECIPES
// GET /api/recipes
// =====================================================

export const getRecipes = async (req, res) => {
  try {
    // -------------------------------------------------
    // PAGINATION
    // -------------------------------------------------

    const page = Math.max(
      parseInt(req.query.page) || 1,
      1
    );

    const limit = Math.min(
      Math.max(
        parseInt(req.query.limit) || 24,
        1
      ),
      100
    );

    const skip = (page - 1) * limit;

    // -------------------------------------------------
    // QUERY PARAMETERS
    // -------------------------------------------------

    const search =
      req.query.search?.trim() || "";

    const cuisine =
      req.query.cuisine?.trim() || "";

    const category =
      req.query.category?.trim() || "";

    const maxCookTime =
      parseInt(req.query.maxCookTime) || null;

    // -------------------------------------------------
    // BUILD QUERY
    // -------------------------------------------------

    const query = {};

    // =================================================
    // SEARCH
    // =================================================

    if (search) {
      query.$or = [
        {
          title: {
            $regex: search,
            $options: "i",
          },
        },
        {
          description: {
            $regex: search,
            $options: "i",
          },
        },
        {
          cuisine: {
            $regex: search,
            $options: "i",
          },
        },
        {
          category: {
            $regex: search,
            $options: "i",
          },
        },
        {
          mealType: {
            $regex: search,
            $options: "i",
          },
        },
        {
          tags: {
            $regex: search,
            $options: "i",
          },
        },
      ];
    }

    // =================================================
    // CUISINE
    // =================================================

    if (cuisine) {
      query.cuisine = {
        $regex: cuisine,
        $options: "i",
      };
    }

    // =================================================
    // CATEGORY
    //
    // We search BOTH category and mealType.
    //
    // Example:
    // cuisine = Indian
    // category = Chicken
    //
    // Result:
    // cuisine contains Indian
    // AND
    // category OR mealType contains Chicken
    // =================================================

    if (category) {
      query.$and = [
        ...(query.$and || []),
        {
          $or: [
            {
              category: {
                $regex: category,
                $options: "i",
              },
            },
            {
              mealType: {
                $regex: category,
                $options: "i",
              },
            },
          ],
        },
      ];
    }

    // =================================================
    // MAX COOK TIME
    // =================================================

    if (maxCookTime) {
      query.cookTime = {
        $lte: maxCookTime,
      };
    }

    // =================================================
    // COUNT
    // =================================================

    const total =
      await Recipe.countDocuments(query);

    // =================================================
    // GET RECIPES
    // =================================================

    const recipes =
      await Recipe.find(query)
        .sort({
          createdAt: -1,
          _id: -1,
        })
        .skip(skip)
        .limit(limit)
        .lean();

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(200).json({
      recipes,

      pagination: {
        page,
        limit,
        total,

        totalPages:
          Math.ceil(total / limit),

        hasNextPage:
          page <
          Math.ceil(total / limit),

        hasPreviousPage:
          page > 1,
      },
    });
  } catch (error) {
    console.error(
      "Get recipes error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load recipes",
    });
  }
};

// =====================================================
// SEARCH RECIPES
// GET /api/recipes/search
// =====================================================

export const searchRecipes = async (
  req,
  res
) => {
  try {
    const search =
      req.query.q ||
      req.query.search ||
      "";

    if (!search.trim()) {
      return res.status(200).json({
        count: 0,
        recipes: [],
      });
    }

    const recipes =
      await Recipe.find({
        $or: [
          {
            title: {
              $regex: search,
              $options: "i",
            },
          },
          {
            description: {
              $regex: search,
              $options: "i",
            },
          },
          {
            cuisine: {
              $regex: search,
              $options: "i",
            },
          },
          {
            category: {
              $regex: search,
              $options: "i",
            },
          },
          {
            mealType: {
              $regex: search,
              $options: "i",
            },
          },
          {
            tags: {
              $regex: search,
              $options: "i",
            },
          },
        ],
      })
        .limit(100)
        .lean();

    return res.status(200).json({
      count: recipes.length,
      recipes,
    });
  } catch (error) {
    console.error(
      "Search recipes error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to search recipes",
    });
  }
};

// =====================================================
// GET FILTER OPTIONS
// GET /api/recipes/filters
// =====================================================

export const getRecipeFilters = async (
  req,
  res
) => {
  try {
    // -------------------------------------------------
    // CUISINES
    // -------------------------------------------------

    const cuisines =
      await Recipe.distinct("cuisine");

    // -------------------------------------------------
    // CATEGORIES
    // -------------------------------------------------

    const categories =
      await Recipe.distinct("category");

    // -------------------------------------------------
    // MEAL TYPES
    // -------------------------------------------------

    const mealTypes =
      await Recipe.distinct("mealType");

    // -------------------------------------------------
    // CLEAN VALUES
    // -------------------------------------------------

    const cleanCuisines = [
      ...new Set(
        cuisines
          .filter(Boolean)
          .map((item) =>
            String(item).trim()
          )
          .filter(Boolean)
      ),
    ].sort();

    const cleanCategories = [
      ...new Set(
        categories
          .filter(Boolean)
          .map((item) =>
            String(item).trim()
          )
          .filter(Boolean)
      ),
    ].sort();

    const cleanMealTypes = [
      ...new Set(
        mealTypes
          .filter(Boolean)
          .map((item) =>
            String(item).trim()
          )
          .filter(Boolean)
      ),
    ].sort();

    // -------------------------------------------------
    // RESPONSE
    // -------------------------------------------------

    return res.status(200).json({
      cuisines: cleanCuisines,
      categories: cleanCategories,
      mealTypes: cleanMealTypes,
    });
  } catch (error) {
    console.error(
      "Get recipe filters error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load filters",
    });
  }
};

// =====================================================
// GET SINGLE RECIPE
// GET /api/recipes/:id
// =====================================================

export const getRecipeById = async (
  req,
  res
) => {
  try {
    const recipe =
      await Recipe.findById(
        req.params.id
      ).lean();

    if (!recipe) {
      return res.status(404).json({
        message:
          "Recipe not found",
      });
    }

    return res.status(200).json(
      recipe
    );
  } catch (error) {
    console.error(
      "Get recipe by ID error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to load recipe",
    });
  }
};

// =====================================================
// MATCH RECIPES WITH KITCHEN
// POST /api/recipes/match
// =====================================================

export const matchRecipes = async (
  req,
  res
) => {
  try {
    const kitchenIngredients =
      Array.isArray(
        req.body?.ingredients
      )
        ? req.body.ingredients
        : [];

    // =================================================
    // NORMALIZE KITCHEN INGREDIENTS
    // =================================================

    const normalizedKitchen = [
      ...new Set(
        kitchenIngredients
          .map((ingredient) =>
            normalizeIngredient(
              ingredient
            )
          )
          .filter(Boolean)
      ),
    ];

    // =================================================
    // NO KITCHEN INGREDIENTS
    // =================================================

    if (
      normalizedKitchen.length === 0
    ) {
      return res.status(200).json({
        count: 0,
        kitchenIngredients: [],
        recipes: [],
      });
    }

    const kitchenSet =
      new Set(normalizedKitchen);

    // =================================================
    // GET ALL RECIPES
    // =================================================

    const recipes =
      await Recipe.find({})
        .lean();

    const matchedRecipes = [];

    // =================================================
    // CHECK EVERY RECIPE
    // =================================================

    for (const recipe of recipes) {
      const recipeIngredients =
        getRecipeIngredients(
          recipe
        );

      if (
        recipeIngredients.length === 0
      ) {
        continue;
      }

      // -------------------------------------------------
      // REMOVE DUPLICATES
      // -------------------------------------------------

      const uniqueRecipeIngredients = [
        ...new Set(
          recipeIngredients
        ),
      ];

      let matchedCount = 0;

      const matchedIngredients = [];
      const missingIngredients = [];

      // =================================================
      // CHECK EACH INGREDIENT
      // =================================================

      for (const ingredient of
        uniqueRecipeIngredients) {
        let matched =
          kitchenSet.has(
            ingredient
          );

        // -------------------------------------------------
        // PARTIAL MATCH
        //
        // onion -> chopped onion
        // tomato -> fresh tomato
        // chicken -> chicken breast
        // -------------------------------------------------

        if (!matched) {
          for (const kitchenIngredient of
            normalizedKitchen) {
            if (
              ingredient.includes(
                kitchenIngredient
              ) ||
              kitchenIngredient.includes(
                ingredient
              )
            ) {
              matched = true;
              break;
            }
          }
        }

        // -------------------------------------------------
        // RESULT
        // -------------------------------------------------

        if (matched) {
          matchedCount++;

          matchedIngredients.push(
            ingredient
          );
        } else {
          missingIngredients.push(
            ingredient
          );
        }
      }

      // =================================================
      // CALCULATE PERCENTAGE
      // =================================================

      const percentage =
        Math.round(
          (matchedCount /
            uniqueRecipeIngredients.length) *
            100
        );

      // =================================================
      // NEVER SHOW 0%
      // =================================================

      if (percentage <= 0) {
        continue;
      }

      // =================================================
      // ADD MATCHED RECIPE
      // =================================================

      matchedRecipes.push({
        ...recipe,

        matchPercentage:
          percentage,

        matchedIngredients,

        missingIngredients,

        matchedIngredientCount:
          matchedCount,

        totalIngredientCount:
          uniqueRecipeIngredients.length,
      });
    }

    // =================================================
    // SORT BEST → WORST
    // =================================================

    matchedRecipes.sort(
      (a, b) => {
        // 1. Highest percentage
        if (
          b.matchPercentage !==
          a.matchPercentage
        ) {
          return (
            b.matchPercentage -
            a.matchPercentage
          );
        }

        // 2. More matched ingredients
        if (
          b.matchedIngredientCount !==
          a.matchedIngredientCount
        ) {
          return (
            b.matchedIngredientCount -
            a.matchedIngredientCount
          );
        }

        // 3. Fewer missing ingredients
        if (
          a.missingIngredients.length !==
          b.missingIngredients.length
        ) {
          return (
            a.missingIngredients.length -
            b.missingIngredients.length
          );
        }

        // 4. Stable alphabetical order
        return (
          a.title || ""
        ).localeCompare(
          b.title || ""
        );
      }
    );

    // =================================================
    // RESPONSE
    // =================================================

    return res.status(200).json({
      count:
        matchedRecipes.length,

      kitchenIngredients:
        normalizedKitchen,

      recipes:
        matchedRecipes,
    });
  } catch (error) {
    console.error(
      "Match recipes error:",
      error
    );

    return res.status(500).json({
      message:
        "Unable to match recipes",
    });
  }
};