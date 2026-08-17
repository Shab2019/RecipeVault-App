import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  Clock,
  ChefHat,
  Utensils,
  Refrigerator,
  X,
  ArrowRight,
  Sparkles,
  Leaf,
} from "lucide-react";

import API, {
  matchRecipesFromIngredients,
} from "../services/api";

const Discover = () => {
  const [searchParams] = useSearchParams();

  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [category, setCategory] = useState("");
  const [maxCookTime, setMaxCookTime] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 24,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [filters, setFilters] = useState({
    cuisines: [],
    categories: [],
    mealTypes: [],
  });

  const fromKitchen =
    searchParams.get("from") === "kitchen";

  const [matchedRecipes, setMatchedRecipes] =
    useState([]);

  const [matchingLoading, setMatchingLoading] =
    useState(false);

  const [matchingError, setMatchingError] =
    useState("");

  const [kitchenIngredients, setKitchenIngredients] =
    useState([]);

  // =====================================================
  // LOAD FILTERS
  // =====================================================

  useEffect(() => {
    const loadFilters = async () => {
      try {
        const response = await API.get(
          "/recipes/filters"
        );

        setFilters({
          cuisines:
            response.data?.cuisines || [],
          categories:
            response.data?.categories || [],
          mealTypes:
            response.data?.mealTypes || [],
        });
      } catch (error) {
        console.error(
          "Failed to load filters:",
          error
        );
      }
    };

    loadFilters();
  }, []);

  // =====================================================
  // LOAD RECIPES
  // =====================================================

  useEffect(() => {
    if (fromKitchen) return;

    let cancelled = false;

    const loadRecipes = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          limit: 24,
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (cuisine) {
          params.cuisine = cuisine;
        }

        if (category) {
          params.category = category;
        }

        if (maxCookTime) {
          params.maxCookTime = maxCookTime;
        }

        const response = await API.get(
          "/recipes",
          { params }
        );

        if (cancelled) return;

        setRecipes(
          response.data?.recipes || []
        );

        setPagination(
          response.data?.pagination || {
            page: 1,
            limit: 24,
            total: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          }
        );
      } catch (error) {
        if (cancelled) return;

        console.error(
          "Failed to load recipes:",
          error
        );

        setError(
          error.response?.data?.message ||
            "Unable to load recipes."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRecipes();

    return () => {
      cancelled = true;
    };
  }, [
    page,
    search,
    cuisine,
    category,
    maxCookTime,
    fromKitchen,
  ]);

  // =====================================================
  // KITCHEN MODE
  // =====================================================

  useEffect(() => {
    if (!fromKitchen) return;

    let cancelled = false;

    const loadKitchenRecipes = async () => {
      try {
        setMatchingLoading(true);
        setMatchingError("");

        const kitchenResponse =
          await API.get("/kitchen");

        if (cancelled) return;

        const fridge =
          kitchenResponse.data?.fridge || [];

        const pantry =
          kitchenResponse.data?.pantry || [];

        const allIngredients = [
          ...fridge,
          ...pantry,
        ];

        const ingredientNames = [
          ...new Set(
            allIngredients
              .map((item) => item?.name)
              .filter(Boolean)
          ),
        ];

        setKitchenIngredients(
          ingredientNames
        );

        if (ingredientNames.length === 0) {
          setMatchedRecipes([]);
          return;
        }

        const result =
          await matchRecipesFromIngredients(
            ingredientNames,
            20
          );

        if (cancelled) return;

        setMatchedRecipes(
          result?.recipes || []
        );
      } catch (error) {
        if (cancelled) return;

        console.error(
          "Kitchen matching error:",
          error
        );

        setMatchingError(
          error.response?.data?.message ||
            "Unable to find recipes from your kitchen."
        );
      } finally {
        if (!cancelled) {
          setMatchingLoading(false);
        }
      }
    };

    loadKitchenRecipes();

    return () => {
      cancelled = true;
    };
  }, [fromKitchen]);

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setPage(1);
  };

  // =====================================================
  // CLEAR
  // =====================================================

  const clearFilters = () => {
    setSearch("");
    setCuisine("");
    setCategory("");
    setMaxCookTime("");
    setPage(1);
  };

  // =====================================================
  // RECIPE CARD
  // =====================================================

  const RecipeCard = ({ recipe }) => {
    const image =
      recipe?.image ||
      recipe?.imageUrl ||
      recipe?.thumbnail ||
      "";

    return (
      <Link
        to={`/recipes/${recipe._id}`}
        className="group overflow-hidden rounded-[28px] border border-[#e8e1d6] bg-[#fffdf9] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(67,76,45,0.12)]"
      >
        {/* IMAGE */}

        <div className="relative aspect-4/3 overflow-hidden bg-[#eee9df]">
          {image ? (
            <img
              src={image}
              alt={recipe.title || "Recipe"}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display =
                  "none";
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[#8d8a80]">
              No image available
            </div>
          )}

          {recipe.cuisine && (
            <span className="absolute left-4 top-4 rounded-full bg-[#fffdf9]/95 px-3.5 py-2 text-xs font-semibold text-[#4f5b32] shadow-sm backdrop-blur">
              {recipe.cuisine}
            </span>
          )}

          {recipe.category ===
            "Vegetarian" && (
            <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#f0f3df] text-[#596638]">
              <Leaf size={16} />
            </span>
          )}
        </div>

        {/* CONTENT */}

        <div className="p-5">
          <h3 className="line-clamp-2 text-[19px] font-semibold tracking-tight text-[#292b22]">
            {recipe.title}
          </h3>

          {recipe.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#7c7c72]">
              {recipe.description}
            </p>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {recipe.cookTime && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f0e7] px-3 py-1.5 text-xs font-medium text-[#6c6d63]">
                <Clock size={13} />
                {recipe.cookTime} min
              </span>
            )}

            {recipe.difficulty && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f0e7] px-3 py-1.5 text-xs font-medium text-[#6c6d63]">
                <ChefHat size={13} />
                {recipe.difficulty}
              </span>
            )}

            {recipe.mealType && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f0e7] px-3 py-1.5 text-xs font-medium text-[#6c6d63]">
                <Utensils size={13} />
                {recipe.mealType}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading && !fromKitchen) {
    return (
      <main className="min-h-screen bg-[#f6f1e8] px-6 py-12">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-4 w-28 rounded bg-[#ddd6c9]" />

          <div className="mt-5 h-12 w-80 rounded bg-[#ddd6c9]" />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map(
              (_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-[28px] bg-[#fffdf9]"
                >
                  <div className="aspect-4/3 bg-[#ddd6c9]" />

                  <div className="space-y-3 p-5">
                    <div className="h-5 w-3/4 rounded bg-[#ddd6c9]" />
                    <div className="h-4 w-full rounded bg-[#ddd6c9]" />
                    <div className="h-4 w-1/2 rounded bg-[#ddd6c9]" />
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f6f1e8] text-[#292b22]">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="border-b border-[#e5ddd0] bg-[#f6f1e8]">
        <div className="mx-auto max-w-7xl px-6 pb-12 pt-14 lg:px-10 lg:pb-16">

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#77824d]">
                <Sparkles size={16} />
                {fromKitchen
                  ? "Smart kitchen matching"
                  : "RecipeVault Discover"}
              </div>

              <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
                {fromKitchen
                  ? "What can you cook today?"
                  : "Find your next favorite recipe."}
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-[#77776e] sm:text-lg">
                {fromKitchen
                  ? "We’ll match the ingredients you already have with recipes you can actually make."
                  : "Explore comforting classics, Indian favorites, quick meals and dishes from around the world."}
              </p>
            </div>

            {fromKitchen && (
              <Link
                to="/kitchen"
                className="inline-flex w-fit items-center gap-2 rounded-full bg-[#4f5b32] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#414b29]"
              >
                <Refrigerator size={17} />
                Manage Kitchen
              </Link>
            )}
          </div>

        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">

        {/* =================================================
            KITCHEN INGREDIENTS
        ================================================= */}

        {fromKitchen && (
          <section className="mt-8 rounded-[30px] border border-[#e5ddd0] bg-[#fffdf9] p-6 shadow-[0_10px_30px_rgba(67,76,45,0.05)] md:p-8">

            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#eef1df] text-[#596638]">
                <Refrigerator size={21} />
              </div>

              <div>
                <h2 className="text-xl font-semibold">
                  What's in your kitchen?
                </h2>

                <p className="mt-1 text-sm text-[#85857b]">
                  We'll use these ingredients to
                  find your best matches.
                </p>
              </div>

            </div>

            {kitchenIngredients.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {kitchenIngredients.map(
                  (ingredient, index) => (
                    <span
                      key={`${ingredient}-${index}`}
                      className="rounded-full bg-[#f0f3df] px-4 py-2 text-sm font-medium capitalize text-[#596638]"
                    >
                      {ingredient}
                    </span>
                  )
                )}
              </div>
            ) : (
              !matchingLoading && (
                <div className="mt-6 rounded-2xl border border-dashed border-[#d9d2c5] p-7 text-center">
                  <p className="text-sm text-[#7c7c72]">
                    Your kitchen doesn't have
                    any ingredients yet.
                  </p>

                  <Link
                    to="/kitchen"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#4f5b32] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Add Ingredients
                    <ArrowRight size={16} />
                  </Link>
                </div>
              )
            )}
          </section>
        )}

        {/* =================================================
            SEARCH + FILTERS
        ================================================= */}

        {!fromKitchen && (
          <section className="mt-8 rounded-[30px] border border-[#e5ddd0] bg-[#fffdf9] p-6 shadow-[0_10px_30px_rgba(67,76,45,0.05)] md:p-8">

            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-3 lg:flex-row"
            >
              <div className="relative flex-1">

                <Search
                  size={19}
                  className="absolute left-5 top-1/2 -translate-y-1/2 text-[#96968b]"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search recipes, ingredients or cuisines..."
                  className="w-full rounded-2xl border border-[#e4ddd1] bg-[#f7f3eb] py-4 pl-12 pr-5 text-sm text-[#292b22] outline-none transition placeholder:text-[#99988f] focus:border-[#75804d] focus:bg-white"
                />

              </div>

              <button
                type="submit"
                className="rounded-2xl bg-[#4f5b32] px-8 py-4 text-sm font-semibold text-white transition hover:bg-[#414b29]"
              >
                Search
              </button>
            </form>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">

              <select
                value={cuisine}
                onChange={(event) => {
                  setCuisine(event.target.value);
                  setPage(1);
                }}
                className="rounded-2xl border border-[#e4ddd1] bg-[#f7f3eb] px-4 py-3.5 text-sm outline-none focus:border-[#75804d]"
              >
                <option value="">
                  All cuisines
                </option>

                {filters.cuisines.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>

              <select
                value={category}
                onChange={(event) => {
                  setCategory(event.target.value);
                  setPage(1);
                }}
                className="rounded-2xl border border-[#e4ddd1] bg-[#f7f3eb] px-4 py-3.5 text-sm outline-none focus:border-[#75804d]"
              >
                <option value="">
                  All categories
                </option>

                {filters.categories.map(
                  (item) => (
                    <option
                      key={item}
                      value={item}
                    >
                      {item}
                    </option>
                  )
                )}
              </select>

              <select
                value={maxCookTime}
                onChange={(event) => {
                  setMaxCookTime(event.target.value);
                  setPage(1);
                }}
                className="rounded-2xl border border-[#e4ddd1] bg-[#f7f3eb] px-4 py-3.5 text-sm outline-none focus:border-[#75804d]"
              >
                <option value="">
                  Any cooking time
                </option>

                <option value="15">
                  Under 15 min
                </option>

                <option value="30">
                  Under 30 min
                </option>

                <option value="45">
                  Under 45 min
                </option>

                <option value="60">
                  Under 60 min
                </option>
              </select>

            </div>

            {(search ||
              cuisine ||
              category ||
              maxCookTime) && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-[#77776e] transition hover:text-[#4f5b32]"
              >
                <X size={15} />
                Clear filters
              </button>
            )}

          </section>
        )}

        {/* =================================================
            ERRORS
        ================================================= */}

        {(error || matchingError) && (
          <div className="mt-7 rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-700">
            {error || matchingError}
          </div>
        )}

        {/* =================================================
            KITCHEN LOADING
        ================================================= */}

        {fromKitchen && matchingLoading && (
          <section className="mt-10">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

              {Array.from({ length: 8 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="animate-pulse overflow-hidden rounded-[28px] bg-[#fffdf9]"
                  >
                    <div className="aspect-4/3 bg-[#ddd6c9]" />

                    <div className="space-y-3 p-5">
                      <div className="h-5 w-3/4 rounded bg-[#ddd6c9]" />
                      <div className="h-4 w-full rounded bg-[#ddd6c9]" />
                      <div className="h-8 w-1/2 rounded-full bg-[#ddd6c9]" />
                    </div>
                  </div>
                )
              )}

            </div>
          </section>
        )}

        {/* =================================================
            KITCHEN RESULTS
        ================================================= */}

        {fromKitchen &&
          !matchingLoading &&
          matchedRecipes.length > 0 && (
            <section className="py-12">

              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[#88905e]">
                  Smart matches
                </p>

                <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                  Best recipes for your kitchen
                </h2>

                <p className="mt-2 text-sm text-[#85857b]">
                  Recipes ranked by the ingredients
                  you already have.
                </p>
              </div>

              <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

                {matchedRecipes.map(
                  (item) => {
                    const recipe =
                      item.recipe;

                    return (
                      <div
                        key={recipe._id}
                        className="group overflow-hidden rounded-[28px] border border-[#e8e1d6] bg-[#fffdf9] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(67,76,45,0.12)]"
                      >

                        <Link
                          to={`/recipes/${recipe._id}`}
                        >
                          <div className="relative aspect-4/3 overflow-hidden bg-[#eee9df]">

                            {recipe.image ? (
                              <img
                                src={recipe.image}
                                alt={
                                  recipe.title ||
                                  "Recipe"
                                }
                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm text-[#8d8a80]">
                                No image
                              </div>
                            )}

                            <div className="absolute left-4 top-4 rounded-full bg-[#4f5b32] px-3 py-1.5 text-xs font-semibold text-white">
                              {item.matchScore}% match
                            </div>

                            {item.canCookNow && (
                              <div className="absolute bottom-4 left-4 rounded-full bg-[#fffdf9] px-3 py-1.5 text-xs font-semibold text-[#4f5b32] shadow-sm">
                                ✓ Cook now
                              </div>
                            )}

                          </div>
                        </Link>

                        <div className="p-5">

                          <Link
                            to={`/recipes/${recipe._id}`}
                          >
                            <h3 className="text-lg font-semibold tracking-tight">
                              {recipe.title}
                            </h3>
                          </Link>

                          {recipe.description && (
                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-[#7c7c72]">
                              {recipe.description}
                            </p>
                          )}

                          {item.matchedIngredients?.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#98978d]">
                                You have
                              </p>

                              <div className="mt-2 flex flex-wrap gap-1.5">
                                {item.matchedIngredients
                                  .slice(0, 4)
                                  .map(
                                    (
                                      ingredient,
                                      index
                                    ) => (
                                      <span
                                        key={index}
                                        className="rounded-full bg-[#edf2df] px-2.5 py-1 text-xs font-medium text-[#5d6a3a]"
                                      >
                                        ✓{" "}
                                        {ingredient}
                                      </span>
                                    )
                                  )}
                              </div>
                            </div>
                          )}

                          {item.missingIngredients?.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs font-semibold uppercase tracking-wider text-[#98978d]">
                                Missing
                              </p>

                              <p className="mt-1 text-xs leading-5 text-[#77776e]">
                                {item.missingIngredients
                                  .slice(0, 3)
                                  .join(", ")}

                                {item.missingIngredients.length > 3 &&
                                  ` +${
                                    item.missingIngredients.length -
                                    3
                                  } more`}
                              </p>
                            </div>
                          )}

                          <div className="mt-5 flex flex-wrap gap-2">

                            {recipe.cookTime && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f0e7] px-3 py-1.5 text-xs text-[#6c6d63]">
                                <Clock size={13} />
                                {recipe.cookTime} min
                              </span>
                            )}

                            {recipe.difficulty && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f0e7] px-3 py-1.5 text-xs text-[#6c6d63]">
                                <ChefHat size={13} />
                                {recipe.difficulty}
                              </span>
                            )}

                          </div>

                        </div>
                      </div>
                    );
                  }
                )}

              </div>
            </section>
          )}

        {/* =================================================
            NO KITCHEN RESULTS
        ================================================= */}

        {fromKitchen &&
          !matchingLoading &&
          kitchenIngredients.length > 0 &&
          matchedRecipes.length === 0 &&
          !matchingError && (
            <section className="my-12 rounded-[30px] bg-[#fffdf9] p-12 text-center">

              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#eef1df] text-[#596638]">
                <ChefHat size={24} />
              </div>

              <h2 className="mt-5 text-xl font-semibold">
                No strong matches found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#77776e]">
                Try adding a few more ingredients
                to your kitchen.
              </p>

              <Link
                to="/discover"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4f5b32] px-6 py-3 text-sm font-semibold text-white"
              >
                Browse all recipes
                <ArrowRight size={16} />
              </Link>

            </section>
          )}

        {/* =================================================
            NORMAL RECIPES
        ================================================= */}

        {!fromKitchen && (
          <>
            <section className="py-12">

              <div className="flex items-end justify-between gap-4">

                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#88905e]">
                    Recipe collection
                  </p>

                  <h2 className="mt-3 text-3xl font-semibold tracking-tight">
                    Explore recipes
                  </h2>

                  <p className="mt-2 text-sm text-[#85857b]">
                    Find something delicious for
                    your next meal.
                  </p>
                </div>

                <p className="hidden text-sm font-medium text-[#85857b] sm:block">
                  {pagination.total} recipes
                </p>

              </div>

              {recipes.length > 0 ? (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {recipes.map(
                    (recipe) => (
                      <RecipeCard
                        key={recipe._id}
                        recipe={recipe}
                      />
                    )
                  )}
                </div>
              ) : (
                <div className="mt-8 rounded-[30px] bg-[#fffdf9] p-12 text-center">

                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f3df] text-[#596638]">
                    <ChefHat size={25} />
                  </div>

                  <h3 className="mt-5 text-xl font-semibold">
                    No recipes found
                  </h3>

                  <p className="mt-2 text-sm text-[#77776e]">
                    Try changing your search or
                    filters.
                  </p>

                </div>
              )}

            </section>

            {/* PAGINATION */}

            {pagination.totalPages > 1 && (
              <div className="mb-20 flex items-center justify-center gap-4">

                <button
                  type="button"
                  disabled={
                    !pagination.hasPreviousPage
                  }
                  onClick={() =>
                    setPage((current) =>
                      Math.max(current - 1, 1)
                    )
                  }
                  className="rounded-full border border-[#ddd5c8] bg-[#fffdf9] px-6 py-3 text-sm font-medium transition hover:bg-[#eee9df] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="rounded-full bg-[#4f5b32] px-5 py-3 text-sm font-medium text-white">
                  {pagination.page} /{" "}
                  {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={
                    !pagination.hasNextPage
                  }
                  onClick={() =>
                    setPage((current) =>
                      current + 1
                    )
                  }
                  className="rounded-full border border-[#ddd5c8] bg-[#fffdf9] px-6 py-3 text-sm font-medium transition hover:bg-[#eee9df] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>
            )}

          </>
        )}

        <div className="h-10" />

      </div>
    </main>
  );
};

export default Discover;