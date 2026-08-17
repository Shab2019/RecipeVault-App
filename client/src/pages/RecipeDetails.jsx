import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Clock,
  Users,
  Heart,
  ChefHat,
  Utensils,
} from "lucide-react";

import API, {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "../services/api";

const RecipeDetails = () => {
  const { id } = useParams();

  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);

  // =====================================================
  // LOAD RECIPE
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const loadRecipe = async () => {
      try {
        setLoading(true);
        setError("");

        if (!id) {
          setError("Recipe ID is missing.");
          return;
        }

        // -------------------------------------------------
        // LOAD RECIPE
        // -------------------------------------------------

        const response = await API.get(`/recipes/${id}`);

        if (cancelled) return;

        setRecipe(response.data);

        // -------------------------------------------------
        // CHECK FAVORITE
        // -------------------------------------------------

        const token =
          localStorage.getItem("recipevault_token") ||
          localStorage.getItem("token");

        if (!token) {
          return;
        }

        try {
          const favoriteResponse = await getFavorites();

          if (cancelled) return;

          const favorites =
            favoriteResponse?.favorites ||
            favoriteResponse?.data?.favorites ||
            [];

          const found = favorites.some((item) => {
            const favoriteId =
              item?._id ||
              item?.id ||
              item?.recipeId?._id ||
              item?.recipeId;

            return String(favoriteId) === String(id);
          });

          setIsFavorite(found);
        } catch (favoriteError) {
          console.error(
            "Favorite check error:",
            favoriteError
          );
        }
      } catch (error) {
        if (cancelled) return;

        console.error("Load recipe error:", error);

        setError(
          error.response?.data?.message ||
            "Unable to load recipe."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRecipe();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // =====================================================
  // FAVORITE
  // =====================================================

  const handleFavorite = async () => {
    const token =
      localStorage.getItem("recipevault_token") ||
      localStorage.getItem("token");

    if (!token) {
      alert("Please log in to save favorites.");
      return;
    }

    if (!id || favoriteLoading) {
      return;
    }

    try {
      setFavoriteLoading(true);

      if (isFavorite) {
        await removeFavorite(id);
        setIsFavorite(false);
      } else {
        await addFavorite(id);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error("Favorite error:", error);

      alert(
        error.response?.data?.message ||
          "Unable to update favorite."
      );
    } finally {
      setFavoriteLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />

          <div className="mt-8 grid gap-10 lg:grid-cols-2">
            <div className="min-h-420px animate-pulse rounded-3xl bg-gray-200 lg:min-h-560px" />

            <div className="space-y-5">
              <div className="h-5 w-32 animate-pulse rounded bg-gray-200" />

              <div className="h-12 w-3/4 animate-pulse rounded bg-gray-200" />

              <div className="h-20 w-full animate-pulse rounded bg-gray-200" />

              <div className="h-16 w-full animate-pulse rounded bg-gray-200" />

              <div className="h-12 w-40 animate-pulse rounded-full bg-gray-200" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // ERROR / NOT FOUND
  // =====================================================

  if (error || !recipe) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl bg-white p-12 text-center">
          <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
            Recipe
          </p>

          <h1 className="mt-3 text-3xl font-semibold">
            Recipe not found
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            {error || "This recipe could not be found."}
          </p>

          <Link
            to="/discover"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-black/80"
          >
            <ArrowLeft size={16} />
            Back to Discover
          </Link>
        </div>
      </main>
    );
  }

  // =====================================================
  // RECIPE DATA
  // =====================================================

  const image =
    recipe.image ||
    recipe.imageUrl ||
    recipe.thumbnail ||
    recipe.photo ||
    "";

  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients
    : [];

  const instructions = Array.isArray(recipe.instructions)
    ? recipe.instructions
    : [];

  // =====================================================
  // HELPERS
  // =====================================================

  const getIngredientText = (ingredient) => {
    if (typeof ingredient === "string") {
      return ingredient;
    }

    if (ingredient && typeof ingredient === "object") {
      return (
        ingredient.name ||
        ingredient.ingredient ||
        ingredient.title ||
        ingredient.original ||
        ""
      );
    }

    return "";
  };

  const getInstructionText = (instruction) => {
    if (typeof instruction === "string") {
      return instruction;
    }

    if (instruction && typeof instruction === "object") {
      return (
        instruction.step ||
        instruction.instruction ||
        instruction.text ||
        instruction.description ||
        ""
      );
    }

    return "";
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f8f7f3] text-[#171717]">

      {/* =================================================
          BACK
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 pb-8 pt-10 lg:px-10 lg:pt-14">
        <Link
          to="/discover"
          className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-black"
        >
          <ArrowLeft size={16} />
          Back to Discover
        </Link>
      </section>

      {/* =================================================
          HERO
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid gap-10 lg:grid-cols-2">

          {/* IMAGE */}

          <div className="relative overflow-hidden rounded-3xl bg-gray-100">
            {image ? (
              <img
                src={image}
                alt={recipe.title || "Recipe"}
                className="min-h-420px w-full object-cover lg:min-h-560px"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="flex min-h-420px items-center justify-center text-sm text-gray-400 lg:min-h-560px">
                No image available
              </div>
            )}

            {/* IMAGE FAVORITE BUTTON */}

            <button
              type="button"
              onClick={handleFavorite}
              disabled={favoriteLoading}
              aria-label={
                isFavorite
                  ? "Remove from favorites"
                  : "Add to favorites"
              }
              className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Heart
                size={21}
                className={
                  isFavorite
                    ? "fill-black text-black"
                    : "text-gray-700"
                }
              />
            </button>
          </div>

          {/* RECIPE INFORMATION */}

          <div className="flex flex-col justify-center">

            {/* TAGS */}

            <div className="flex flex-wrap gap-2">
              {recipe.cuisine && (
                <span className="rounded-full bg-white px-4 py-2 text-xs font-medium">
                  {recipe.cuisine}
                </span>
              )}

              {recipe.category && (
                <span className="rounded-full bg-white px-4 py-2 text-xs font-medium">
                  {recipe.category}
                </span>
              )}

              {recipe.mealType && (
                <span className="rounded-full bg-white px-4 py-2 text-xs font-medium">
                  {recipe.mealType}
                </span>
              )}
            </div>

            {/* TITLE */}

            <h1 className="mt-6 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              {recipe.title}
            </h1>

            {/* DESCRIPTION */}

            {recipe.description && (
              <p className="mt-6 max-w-xl text-base leading-7 text-gray-500">
                {recipe.description}
              </p>
            )}

            {/* META */}

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">

              <div className="rounded-2xl bg-white p-4">
                <Clock size={18} className="text-gray-400" />

                <p className="mt-3 text-xs text-gray-400">
                  Cook time
                </p>

                <p className="mt-1 font-semibold">
                  {recipe.cookTime
                    ? `${recipe.cookTime} min`
                    : "-"}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4">
                <Users size={18} className="text-gray-400" />

                <p className="mt-3 text-xs text-gray-400">
                  Servings
                </p>

                <p className="mt-1 font-semibold">
                  {recipe.servings || "-"}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4">
                <ChefHat
                  size={18}
                  className="text-gray-400"
                />

                <p className="mt-3 text-xs text-gray-400">
                  Difficulty
                </p>

                <p className="mt-1 font-semibold">
                  {recipe.difficulty || "-"}
                </p>
              </div>

              <div className="rounded-2xl bg-white p-4">
                <Utensils
                  size={18}
                  className="text-gray-400"
                />

                <p className="mt-3 text-xs text-gray-400">
                  Meal type
                </p>

                <p className="mt-1 font-semibold">
                  {recipe.mealType || "-"}
                </p>
              </div>

            </div>

            {/* FAVORITE */}

            <button
              type="button"
              onClick={handleFavorite}
              disabled={favoriteLoading}
              className="mt-8 flex w-fit items-center gap-2 rounded-full bg-black px-7 py-3.5 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Heart
                size={17}
                className={
                  isFavorite
                    ? "fill-white"
                    : ""
                }
              />

              {favoriteLoading
                ? "Updating..."
                : isFavorite
                ? "Saved to favorites"
                : "Save to favorites"}
            </button>
          </div>
        </div>
      </section>

      {/* =================================================
          RECIPE CONTENT
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">

          {/* =================================================
              LEFT COLUMN
          ================================================= */}

          <div>

            {/* INGREDIENTS */}

            <div>
              <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
                What you need
              </p>

              <h2 className="mt-3 text-3xl font-semibold">
                Ingredients
              </h2>

              <div className="mt-7 rounded-3xl bg-white p-6">
                {ingredients.length > 0 ? (
                  <ul className="space-y-4">
                    {ingredients.map(
                      (ingredient, index) => (
                        <li
                          key={index}
                          className="flex gap-3 border-b border-black/5 pb-4 last:border-0 last:pb-0"
                        >
                          <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-black" />

                          <span className="text-sm leading-6 text-gray-600">
                            {getIngredientText(
                              ingredient
                            )}
                          </span>
                        </li>
                      )
                    )}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">
                    No ingredients available.
                  </p>
                )}
              </div>
            </div>

            {/* NUTRITION */}

            {recipe.nutrition && (
              <div className="mt-10">
                <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
                  Nutrition
                </p>

                <h2 className="mt-3 text-3xl font-semibold">
                  Per serving
                </h2>

                <div className="mt-6 grid grid-cols-2 gap-3">

                  <div className="rounded-2xl bg-white p-5">
                    <p className="text-xs text-gray-400">
                      Calories
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {recipe.nutrition.calories ??
                        "-"}
                      {recipe.nutrition.calories !=
                        null && " kcal"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5">
                    <p className="text-xs text-gray-400">
                      Protein
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {recipe.nutrition.protein ??
                        "-"}
                      {recipe.nutrition.protein !=
                        null && " g"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5">
                    <p className="text-xs text-gray-400">
                      Carbs
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {recipe.nutrition.carbs ??
                        "-"}
                      {recipe.nutrition.carbs !=
                        null && " g"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white p-5">
                    <p className="text-xs text-gray-400">
                      Fat
                    </p>

                    <p className="mt-2 text-xl font-semibold">
                      {recipe.nutrition.fat ??
                        "-"}
                      {recipe.nutrition.fat !=
                        null && " g"}
                    </p>
                  </div>

                </div>
              </div>
            )}

          </div>

          {/* =================================================
              RIGHT COLUMN — INSTRUCTIONS
          ================================================= */}

          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
              Let's cook
            </p>

            <h2 className="mt-3 text-3xl font-semibold">
              Instructions
            </h2>

            <div className="mt-7 space-y-5">
              {instructions.length > 0 ? (
                instructions.map(
                  (instruction, index) => (
                    <div
                      key={index}
                      className="flex gap-5 rounded-3xl bg-white p-6"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                        {index + 1}
                      </div>

                      <p className="pt-1 text-sm leading-7 text-gray-600">
                        {getInstructionText(
                          instruction
                        )}
                      </p>
                    </div>
                  )
                )
              ) : (
                <div className="rounded-3xl bg-white p-6">
                  <p className="text-sm text-gray-500">
                    No instructions available.
                  </p>
                </div>
              )}
            </div>
          </div>

        </div>
      </section>

      {/* =================================================
          BOTTOM
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">
        <div className="rounded-3xl bg-black px-6 py-10 text-center text-white sm:px-10">
          <h2 className="text-2xl font-semibold">
            Enjoy your meal!
          </h2>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-white/60">
            Found a recipe you love? Save it to your
            favorites so you can come back to it anytime.
          </p>

          <Link
            to="/discover"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/90"
          >
            <ArrowLeft size={16} />
            Discover more recipes
          </Link>
        </div>
      </section>

    </main>
  );
};

export default RecipeDetails;