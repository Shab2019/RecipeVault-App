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
} from "lucide-react";

import API, {
  matchRecipesFromIngredients,
} from "../services/api";

// =====================================================
// DISCOVER
// =====================================================

const Discover = () => {
  const [searchParams] = useSearchParams();

  // =====================================================
  // NORMAL DISCOVER STATE
  // =====================================================

  const [recipes, setRecipes] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [cuisine, setCuisine] = useState("");

  const [category, setCategory] = useState("");

  const [maxCookTime, setMaxCookTime] =
    useState("");

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 24,
    total: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  // =====================================================
  // FILTER OPTIONS
  // =====================================================

  const [filters, setFilters] = useState({
    cuisines: [],
    categories: [],
    mealTypes: [],
  });

  // =====================================================
  // KITCHEN MODE
  // =====================================================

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
        const response =
          await API.get("/recipes/filters");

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
  // LOAD NORMAL RECIPES
  // =====================================================

  useEffect(() => {
    // -------------------------------------------------
    // Don't load normal recipes in kitchen mode.
    // Kitchen mode has its own matching API.
    // -------------------------------------------------

    if (fromKitchen) {
      return;
    }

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
          {
            params,
          }
        );

        if (cancelled) {
          return;
        }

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
        if (cancelled) {
          return;
        }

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
  // LOAD KITCHEN + MATCH RECIPES
  // =====================================================

  useEffect(() => {
    if (!fromKitchen) {
      return;
    }

    let cancelled = false;

    const loadKitchenRecipes = async () => {
      try {
        setMatchingLoading(true);
        setMatchingError("");

        // -------------------------------------------------
        // GET USER KITCHEN
        // -------------------------------------------------

        const kitchenResponse =
          await API.get("/kitchen");

        if (cancelled) {
          return;
        }

        const fridge =
          kitchenResponse.data?.fridge || [];

        const pantry =
          kitchenResponse.data?.pantry || [];

        // -------------------------------------------------
        // COMBINE FRIDGE + PANTRY
        // -------------------------------------------------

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

        // -------------------------------------------------
        // EMPTY KITCHEN
        // -------------------------------------------------

        if (ingredientNames.length === 0) {
          setMatchedRecipes([]);
          return;
        }

        // -------------------------------------------------
        // MATCH RECIPES
        // -------------------------------------------------

        const result =
          await matchRecipesFromIngredients(
            ingredientNames,
            20
          );

        if (cancelled) {
          return;
        }

        setMatchedRecipes(
          result?.recipes || []
        );
      } catch (error) {
        if (cancelled) {
          return;
        }

        console.error(
          "Kitchen recipe matching error:",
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
  // CLEAR FILTERS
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
        className="group overflow-hidden rounded-3xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
      >
        {/* IMAGE */}

        <div className="relative aspect-4/3 overflow-hidden bg-gray-100">
          {image ? (
            <img
              src={image}
              alt={recipe.title || "Recipe"}
              className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              onError={(event) => {
                event.currentTarget.style.display =
                  "none";
              }}
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-gray-400">
              No image
            </div>
          )}

          {/* CUISINE */}

          {recipe.cuisine && (
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-medium shadow-sm">
              {recipe.cuisine}
            </span>
          )}
        </div>

        {/* CONTENT */}

        <div className="p-5">
          <h3 className="text-lg font-semibold tracking-tight">
            {recipe.title}
          </h3>

          {recipe.description && (
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
              {recipe.description}
            </p>
          )}

          {/* META */}

          <div className="mt-5 flex flex-wrap gap-2">
            {recipe.cookTime && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f7f3] px-3 py-1.5 text-xs text-gray-600">
                <Clock size={13} />
                {recipe.cookTime} min
              </span>
            )}

            {recipe.difficulty && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f7f3] px-3 py-1.5 text-xs text-gray-600">
                <ChefHat size={13} />
                {recipe.difficulty}
              </span>
            )}

            {recipe.mealType && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f7f3] px-3 py-1.5 text-xs text-gray-600">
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
  // LOADING NORMAL DISCOVER
  // =====================================================

  if (loading && !fromKitchen) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-12">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse">
            <div className="h-4 w-24 rounded bg-gray-200" />

            <div className="mt-4 h-12 w-72 rounded bg-gray-200" />

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-3xl bg-white"
                  >
                    <div className="aspect-4/3 bg-gray-200" />

                    <div className="space-y-3 p-5">
                      <div className="h-5 w-3/4 rounded bg-gray-200" />

                      <div className="h-4 w-full rounded bg-gray-200" />

                      <div className="h-4 w-1/2 rounded bg-gray-200" />
                    </div>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </main>
    );
  }

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f8f7f3] px-6 py-10 text-[#171717]">
      <div className="mx-auto max-w-7xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <section>
          <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
            {fromKitchen
              ? "From your kitchen"
              : "Discover"}
          </p>

          <div className="mt-3 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                {fromKitchen
                  ? "What can you cook?"
                  : "Discover recipes"}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
                {fromKitchen
                  ? "Recipes ranked by how well they match the ingredients already available in your kitchen."
                  : "Explore recipes, search for something specific, or filter by cuisine, category and cooking time."}
              </p>
            </div>

            {fromKitchen && (
              <Link
                to="/kitchen"
                className="inline-flex w-fit items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white transition hover:bg-black/80"
              >
                <Refrigerator size={17} />
                Manage Kitchen
              </Link>
            )}
          </div>
        </section>

        {/* =================================================
            KITCHEN INGREDIENTS
        ================================================= */}

        {fromKitchen && (
          <section className="mt-8 rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black text-white">
                <Refrigerator size={20} />
              </div>

              <div className="min-w-0">
                <h2 className="text-xl font-semibold">
                  Ingredients in your kitchen
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  We're using these ingredients to find
                  your best recipe matches.
                </p>
              </div>
            </div>

            {kitchenIngredients.length > 0 ? (
              <div className="mt-6 flex flex-wrap gap-2">
                {kitchenIngredients.map(
                  (ingredient, index) => (
                    <span
                      key={`${ingredient}-${index}`}
                      className="rounded-full bg-[#f8f7f3] px-4 py-2 text-sm font-medium capitalize"
                    >
                      {ingredient}
                    </span>
                  )
                )}
              </div>
            ) : (
              !matchingLoading && (
                <div className="mt-6 rounded-2xl border border-dashed border-black/10 p-6 text-center">
                  <p className="text-sm text-gray-500">
                    Your kitchen doesn't have any
                    ingredients yet.
                  </p>

                  <Link
                    to="/kitchen"
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm font-medium text-white"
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
            NORMAL SEARCH + FILTERS
        ================================================= */}

        {!fromKitchen && (
          <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm md:p-8">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col gap-4 lg:flex-row"
            >
              {/* SEARCH */}

              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPage(1);
                  }}
                  placeholder="Search recipes, ingredients, cuisines..."
                  className="w-full rounded-2xl border border-black/10 bg-[#f8f7f3] py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-black"
                />
              </div>

              <button
                type="submit"
                className="rounded-2xl bg-black px-6 py-3.5 text-sm font-medium text-white transition hover:bg-black/80"
              >
                Search
              </button>
            </form>

            {/* FILTERS */}

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <select
                value={cuisine}
                onChange={(event) => {
                  setCuisine(event.target.value);
                  setPage(1);
                }}
                className="rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3 text-sm outline-none focus:border-black"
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
                className="rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3 text-sm outline-none focus:border-black"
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
                className="rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3 text-sm outline-none focus:border-black"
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
                className="mt-4 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-black"
              >
                <X size={15} />
                Clear filters
              </button>
            )}
          </section>
        )}

        {/* =================================================
            KITCHEN ERROR
        ================================================= */}

        {fromKitchen && matchingError && (
          <div className="mt-7 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
            {matchingError}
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
                    className="animate-pulse overflow-hidden rounded-3xl bg-white"
                  >
                    <div className="aspect-4/3 bg-gray-200" />

                    <div className="space-y-3 p-5">
                      <div className="h-5 w-3/4 rounded bg-gray-200" />

                      <div className="h-4 w-full rounded bg-gray-200" />

                      <div className="h-8 w-1/2 rounded-full bg-gray-200" />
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
            <section className="mt-10">
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
                  Smart matches
                </p>

                <h2 className="mt-3 text-3xl font-semibold">
                  Best recipes for your kitchen
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  Recipes are ranked by how many of your 
                  ingredients you already have.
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
                        className="group overflow-hidden rounded-3xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                      >
                        {/* IMAGE */}

                        <Link
                          to={`/recipes/${recipe._id}`}
                          className="block"
                        >
                          <div className="relative aspect-4/3 overflow-hidden bg-gray-100">
                            {recipe.image ? (
                              <img
                                src={recipe.image}
                                alt={
                                  recipe.title ||
                                  "Recipe"
                                }
                                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-sm text-gray-400">
                                No image
                              </div>
                            )}

                            {/* MATCH SCORE */}

                            <div className="absolute left-4 top-4 rounded-full bg-black px-3 py-1.5 text-xs font-semibold text-white">
                              {item.matchScore}% match
                            </div>

                            {/* CAN COOK */}

                            {item.canCookNow && (
                              <div className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-black shadow-sm">
                                ✓ Cook now
                              </div>
                            )}
                          </div>
                        </Link>

                        {/* CONTENT */}

                        <div className="p-5">
                          <Link
                            to={`/recipes/${recipe._id}`}
                          >
                            <h3 className="text-lg font-semibold tracking-tight transition group-hover:underline">
                              {recipe.title}
                            </h3>
                          </Link>

                          {recipe.description && (
                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                              {recipe.description}
                            </p>
                          )}

                          {/* MATCHED */}

                          {item.matchedIngredients
                            ?.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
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
                                        className="rounded-full bg-green-50 px-2.5 py-1 text-xs text-green-700"
                                      >
                                        ✓{" "}
                                        {
                                          ingredient
                                        }
                                      </span>
                                    )
                                  )}
                              </div>
                            </div>
                          )}

                          {/* MISSING */}

                          {item.missingIngredients
                            ?.length > 0 && (
                            <div className="mt-4">
                              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">
                                Missing
                              </p>

                              <p className="mt-1 text-xs leading-5 text-gray-500">
                                {item.missingIngredients
                                  .slice(0, 3)
                                  .join(", ")}

                                {item.missingIngredients
                                  .length > 3 &&
                                  ` +${
                                    item
                                      .missingIngredients
                                      .length -
                                    3
                                  } more`}
                              </p>
                            </div>
                          )}

                          {/* META */}

                          <div className="mt-5 flex flex-wrap gap-2">
                            {recipe.cookTime && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f7f3] px-3 py-1.5 text-xs text-gray-600">
                                <Clock size={13} />
                                {
                                  recipe.cookTime
                                }{" "}
                                min
                              </span>
                            )}

                            {recipe.difficulty && (
                              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f8f7f3] px-3 py-1.5 text-xs text-gray-600">
                                <ChefHat size={13} />
                                {
                                  recipe.difficulty
                                }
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
            <section className="mt-10 rounded-3xl bg-white p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8f7f3]">
                <ChefHat size={24} />
              </div>

              <h2 className="mt-5 text-xl font-semibold">
                No strong matches found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                Try adding a few more ingredients to
                your kitchen or browse all recipes.
              </p>

              <Link
                to="/discover"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white"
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
            {error && (
              <div className="mt-8 rounded-2xl bg-red-50 px-5 py-4 text-sm text-red-700">
                {error}
              </div>
            )}

            <section className="mt-10">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-gray-400">
                    Recipes
                  </p>

                  <h2 className="mt-3 text-3xl font-semibold">
                    Explore
                  </h2>
                </div>

                <p className="text-sm text-gray-400">
                  {pagination.total} recipes
                </p>
              </div>

              {recipes.length > 0 ? (
                <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                <div className="mt-7 rounded-3xl bg-white p-10 text-center">
                  <ChefHat
                    size={28}
                    className="mx-auto text-gray-400"
                  />

                  <h3 className="mt-4 text-xl font-semibold">
                    No recipes found
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    Try changing your search or
                    filters.
                  </p>
                </div>
              )}
            </section>

            {/* =================================================
                PAGINATION
            ================================================= */}

            {pagination.totalPages > 1 && (
              <div className="mt-10 flex items-center justify-center gap-3">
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
                  className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-500">
                  Page {pagination.page} of{" "}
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
                  className="rounded-full border border-black/10 bg-white px-5 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        <div className="h-20" />
      </div>
    </main>
  );
};

export default Discover;