import Recipe from "../models/Recipe.js";

// =====================================================
// TEXT NORMALIZATION
// =====================================================

const normalizeText = (value = "") => {
  return String(value)
    .toLowerCase()
    .replace(/[(){}\[\],.:;!?'"`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

// =====================================================
// INGREDIENT ALIASES
// =====================================================

const aliases = {
  tomatoes: "tomato",
  tomato: "tomato",

  onions: "onion",
  onion: "onion",

  potatoes: "potato",
  potato: "potato",

  carrots: "carrot",
  carrot: "carrot",

  cucumbers: "cucumber",
  cucumber: "cucumber",

  mushrooms: "mushroom",
  mushroom: "mushroom",

  eggs: "egg",
  egg: "egg",

  bananas: "banana",
  banana: "banana",

  apples: "apple",
  apple: "apple",

  lemons: "lemon",
  lemon: "lemon",

  limes: "lime",
  lime: "lime",

  chillies: "chili",
  chilies: "chili",
  chilli: "chili",
  chili: "chili",

  capsicums: "capsicum",
  capsicum: "capsicum",

  prawns: "shrimp",
  prawn: "shrimp",
  shrimp: "shrimp",

  yoghurt: "yogurt",
  curd: "yogurt",
  yogurt: "yogurt",

  coriander: "cilantro",
  "coriander leaves": "cilantro",
  cilantro: "cilantro",

  "chicken breast": "chicken",
  "chicken breasts": "chicken",
  "chicken thigh": "chicken",
  "chicken thighs": "chicken",
  chicken: "chicken",

  "cottage cheese": "paneer",
  paneer: "paneer",

  garammasala: "garam masala",
  "garam masala": "garam masala",
};

// =====================================================
// NORMALIZE INGREDIENT
// =====================================================

const normalizeIngredient = (ingredient) => {
  if (
    ingredient &&
    typeof ingredient === "object"
  ) {
    ingredient =
      ingredient.name ||
      ingredient.ingredient ||
      ingredient.title ||
      ingredient.original ||
      "";
  }

  let value = normalizeText(ingredient);

  if (!value) {
    return "";
  }

  // Remove quantities and units
  value = value.replace(
    /^(?:\d+(?:\.\d+)?|\d+\/\d+)\s*(g|kg|mg|ml|l|oz|lb|lbs|cup|cups|tbsp|tsp|teaspoon|teaspoons|tablespoon|tablespoons)\b/i,
    ""
  );

  // Remove preparation words
  value = value
    .replace(
      /\b(chopped|diced|sliced|minced|grated|fresh|frozen|boiled|cooked|large|small|medium)\b/g,
      ""
    )
    .replace(/\s+/g, " ")
    .trim();

  // Alias
  if (aliases[value]) {
    return aliases[value];
  }

  // Plural normalization
  if (
    value.endsWith("ies") &&
    value.length > 4
  ) {
    value = value.slice(0, -3) + "y";
  } else if (
    value.endsWith("es") &&
    value.length > 4
  ) {
    value = value.slice(0, -2);
  } else if (
    value.endsWith("s") &&
    !value.endsWith("ss") &&
    value.length > 3
  ) {
    value = value.slice(0, -1);
  }

  return aliases[value] || value;
};

// =====================================================
// PANTRY STAPLES
// =====================================================

const stapleIngredients = new Set([
  "salt",
  "water",
  "oil",
  "vegetable oil",
  "olive oil",
  "cooking oil",
  "pepper",
  "black pepper",
  "sugar",
  "flour",
  "all purpose flour",
  "garlic",
  "ginger",
]);

// =====================================================
// MATCH RECIPES
// =====================================================

export const matchRecipesFromIngredients =
  async (req, res) => {
    const startTime = Date.now();

    try {
      const {
        ingredients = [],
        limit = 20,
      } = req.body;

      // =================================================
      // VALIDATION
      // =================================================

      if (!Array.isArray(ingredients)) {
        return res.status(400).json({
          message:
            "Ingredients must be an array",
        });
      }

      // =================================================
      // NORMALIZE USER INGREDIENTS
      // =================================================

      const cleanedIngredients = [
        ...new Set(
          ingredients
            .map(normalizeIngredient)
            .filter(Boolean)
        ),
      ];

      if (
        cleanedIngredients.length === 0
      ) {
        return res.status(400).json({
          message:
            "Please provide at least one ingredient",
        });
      }

      // =================================================
      // LIMIT
      // =================================================

      const requestedLimit = Math.min(
        Math.max(
          Number(limit) || 20,
          1
        ),
        50
      );

      // =================================================
      // REQUIRED INGREDIENTS
      // =================================================

      const requiredIngredients =
        cleanedIngredients.filter(
          (ingredient) =>
            !stapleIngredients.has(
              ingredient
            )
        );

      const ingredientsToMatch =
        requiredIngredients.length > 0
          ? requiredIngredients
          : cleanedIngredients;

      // =================================================
      // MONGODB AGGREGATION
      //
      // MongoDB calculates:
      // - matched ingredients
      // - total ingredients
      // - match percentage
      // =================================================

      const pipeline = [
        // ------------------------------------------------
        // Find recipes containing at least one ingredient
        // ------------------------------------------------

        {
          $match: {
            normalizedIngredients: {
              $in: ingredientsToMatch,
            },
          },
        },

        // ------------------------------------------------
        // Remove pantry staples from recipe ingredients
        // ------------------------------------------------

        {
          $set: {
            requiredIngredients: {
              $filter: {
                input: "$normalizedIngredients",
                as: "ingredient",
                cond: {
                  $not: [
                    {
                      $in: [
                        "$$ingredient",
                        Array.from(
                          stapleIngredients
                        ),
                      ],
                    },
                  ],
                },
              },
            },
          },
        },

        // ------------------------------------------------
        // Calculate matched ingredients
        // ------------------------------------------------

        {
          $set: {
            matchedNormalizedIngredients: {
              $setIntersection: [
                "$requiredIngredients",
                ingredientsToMatch,
              ],
            },
          },
        },

        // ------------------------------------------------
        // Count ingredients
        // ------------------------------------------------

        {
          $set: {
            totalRequired: {
              $size:
                "$requiredIngredients",
            },

            matchedCount: {
              $size:
                "$matchedNormalizedIngredients",
            },
          },
        },

        // ------------------------------------------------
        // Calculate base score
        // ------------------------------------------------

        {
          $set: {
            baseScore: {
              $cond: [
                {
                  $gt: [
                    "$totalRequired",
                    0,
                  ],
                },
                {
                  $multiply: [
                    {
                      $divide: [
                        "$matchedCount",
                        "$totalRequired",
                      ],
                    },
                    100,
                  ],
                },
                0,
              ],
            },
          },
        },

        // ------------------------------------------------
        // Exact match bonus
        // ------------------------------------------------

        {
          $set: {
            exactBonus: {
              $min: [
                {
                  $multiply: [
                    "$matchedCount",
                    2,
                  ],
                },
                8,
              ],
            },
          },
        },

        // ------------------------------------------------
        // Completion bonus
        // ------------------------------------------------

        {
          $set: {
            completionBonus: {
              $cond: [
                {
                  $eq: [
                    "$baseScore",
                    100,
                  ],
                },
                10,

                {
                  $cond: [
                    {
                      $gte: [
                        "$baseScore",
                        80,
                      ],
                    },
                    5,
                    0,
                  ],
                },
              ],
            },
          },
        },

        // ------------------------------------------------
        // Final score
        // ------------------------------------------------

        {
          $set: {
            matchScore: {
              $min: [
                100,
                {
                  $round: [
                    {
                      $add: [
                        "$baseScore",
                        "$exactBonus",
                        "$completionBonus",
                      ],
                    },
                    0,
                  ],
                },
              ],
            },
          },
        },

        // ------------------------------------------------
        // Ignore weak recipes
        // ------------------------------------------------

        {
          $match: {
            matchScore: {
              $gte: 50,
            },
          },
        },

        // ------------------------------------------------
        // Missing ingredients
        // ------------------------------------------------

        {
          $set: {
            missingNormalizedIngredients: {
              $setDifference: [
                "$requiredIngredients",
                ingredientsToMatch,
              ],
            },
          },
        },

        // ------------------------------------------------
        // Can cook now
        // ------------------------------------------------

        {
          $set: {
            canCookNow: {
              $eq: [
                {
                  $size:
                    "$missingNormalizedIngredients",
                },
                0,
              ],
            },
          },
        },

        // ------------------------------------------------
        // Sort
        // ------------------------------------------------

        {
          $sort: {
            matchScore: -1,
            canCookNow: -1,
            matchedCount: -1,
            cookTime: 1,
            title: 1,
          },
        },

        // ------------------------------------------------
        // Keep only enough results
        //
        // Take more than requested so that Node can
        // prepare the final response.
        // ------------------------------------------------

        {
          $limit:
            requestedLimit * 3,
        },

        // ------------------------------------------------
        // Return required fields
        // ------------------------------------------------

        {
          $project: {
            title: 1,
            image: 1,
            description: 1,
            cuisine: 1,
            category: 1,
            mealType: 1,
            difficulty: 1,
            cookTime: 1,
            servings: 1,
            ingredients: 1,
            tags: 1,
            nutrition: 1,

            normalizedIngredients: 1,

            matchedNormalizedIngredients: 1,

            missingNormalizedIngredients: 1,

            matchScore: 1,

            matchedCount: 1,

            totalRequired: 1,

            canCookNow: 1,
          },
        },
      ];

      // =================================================
      // RUN AGGREGATION
      // =================================================

      const candidateRecipes =
        await Recipe.aggregate(
          pipeline
        );

      // =================================================
      // CONVERT RESULTS FOR FRONTEND
      // =================================================

      const results = candidateRecipes
        .map((recipe) => {
          const normalizedIngredients =
            Array.isArray(
              recipe.normalizedIngredients
            )
              ? recipe.normalizedIngredients
              : [];

          const matchedSet =
            new Set(
              Array.isArray(
                recipe.matchedNormalizedIngredients
              )
                ? recipe.matchedNormalizedIngredients
                : []
            );

          const matchedIngredients = [];
          const missingIngredients = [];

          const originalIngredients =
            Array.isArray(
              recipe.ingredients
            )
              ? recipe.ingredients
              : [];

          for (
            const ingredient of
              originalIngredients
          ) {
            const normalized =
              normalizeIngredient(
                ingredient
              );

            if (
              !normalized ||
              stapleIngredients.has(
                normalized
              )
            ) {
              continue;
            }

            if (
              matchedSet.has(normalized)
            ) {
              matchedIngredients.push(
                ingredient
              );
            } else {
              missingIngredients.push(
                ingredient
              );
            }
          }

          return {
            recipe: {
              _id: recipe._id,
              title: recipe.title,
              image: recipe.image,
              description:
                recipe.description,
              cuisine: recipe.cuisine,
              category:
                recipe.category,
              mealType:
                recipe.mealType,
              difficulty:
                recipe.difficulty,
              cookTime:
                recipe.cookTime,
              servings:
                recipe.servings,
              tags:
                recipe.tags || [],
              nutrition:
                recipe.nutrition || {},
            },

            matchScore:
              recipe.matchScore,

            matchedIngredients,

            missingIngredients,

            canCookNow:
              missingIngredients.length ===
              0,

            matchedIngredientCount:
              matchedIngredients.length,

            totalIngredientCount:
              recipe.totalRequired,
          };
        })
        .slice(0, requestedLimit);

      // =================================================
      // LOG PERFORMANCE
      // =================================================

      const elapsed =
        Date.now() - startTime;

      console.log(
        `Ingredient matching completed in ${elapsed}ms`
      );

      console.log(
        `Candidates returned by MongoDB: ${candidateRecipes.length}`
      );

      console.log(
        `Final matches: ${results.length}`
      );

      // =================================================
      // RESPONSE
      // =================================================

      return res.status(200).json({
        ingredients:
          cleanedIngredients,

        totalRecipesChecked:
          candidateRecipes.length,

        totalMatches:
          results.length,

        recipes:
          results,
      });
    } catch (error) {
      console.error(
        "Ingredient matching error:",
        error
      );

      return res.status(500).json({
        message:
          "Server error while matching recipes",
      });
    }
  };