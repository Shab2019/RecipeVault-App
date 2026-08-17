import { useState } from "react";
import {
  Refrigerator,
  Plus,
  X,
  Search,
  Clock,
  ChefHat,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";

const MATCH_API_URL = "http://localhost:5000/api/recipes/fridge";

const Fridge = () => {
  const [input, setInput] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // ADD INGREDIENT
  // =====================================================

  const addIngredient = () => {
    const value = input.trim().toLowerCase();

    if (!value) return;

    if (ingredients.includes(value)) {
      setInput("");
      return;
    }

    setIngredients((prev) => [...prev, value]);
    setInput("");
    setError("");
  };

  // =====================================================
  // REMOVE INGREDIENT
  // =====================================================

  const removeIngredient = (ingredient) => {
    setIngredients((prev) =>
      prev.filter((item) => item !== ingredient)
    );

    setRecipes([]);
  };

  // =====================================================
  // ENTER KEY
  // =====================================================

  const handleKeyDown = (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addIngredient();
    }
  };

  // =====================================================
  // FIND RECIPES
  // =====================================================

  const findRecipes = async () => {
    if (ingredients.length === 0) {
      setError("Please add at least one ingredient.");
      return;
    }

    setLoading(true);
    setError("");
    setRecipes([]);

    try {
      const response = await fetch(MATCH_API_URL, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          ingredients,
        }),
      });

      const data = await response.json();

      console.log("Fridge matching status:", response.status);
      console.log("Fridge matching response:", data);

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to find recipes."
        );
      }

      setRecipes(
        Array.isArray(data.recipes)
          ? data.recipes
          : []
      );
    } catch (error) {
      console.error("Fridge error:", error);

      setError(
        error.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // GET RECIPE OBJECT
  // =====================================================

  const getRecipe = (result) => {
    // Supports both:
    // { _id, title, image }
    //
    // and:
    // { recipe: { _id, title, image }, matchPercentage }

    return result?.recipe || result;
  };

  return (
    <div className="min-h-screen bg-[#faf9f6] px-6 py-12">
      <div className="mx-auto max-w-6xl">

        {/* =================================================
            HEADER
        ================================================= */}

        <div className="mb-10 text-center">

          <div className="mb-5 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
              <Refrigerator size={30} />
            </div>
          </div>

          <p className="mb-3 text-sm uppercase tracking-[0.3em] text-gray-500">
            RecipeVault Kitchen
          </p>

          <h1 className="text-4xl font-medium tracking-tight md:text-5xl">
            What's in your fridge?
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-gray-500">
            Tell us what ingredients you already have,
            and we'll find delicious recipes you can make.
          </p>

        </div>

        {/* =================================================
            INGREDIENT BOX
        ================================================= */}

        <div className="mx-auto max-w-3xl rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">

          <label className="mb-3 block text-sm font-medium">
            Add ingredients
          </label>

          <div className="flex gap-3">

            <input
              type="text"
              value={input}
              onChange={(event) =>
                setInput(event.target.value)
              }
              onKeyDown={handleKeyDown}
              placeholder="e.g. potato, onion, paneer..."
              className="min-w-0 flex-1 rounded-full border border-gray-200 bg-gray-50 px-5 py-3 outline-none transition focus:border-gray-400"
            />

            <button
              type="button"
              onClick={addIngredient}
              className="flex items-center gap-2 rounded-full bg-black px-5 py-3 text-sm text-white transition hover:opacity-80"
            >
              <Plus size={17} />
              Add
            </button>

          </div>

          {/* INGREDIENT CHIPS */}

          {ingredients.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">

              {ingredients.map((ingredient) => (
                <span
                  key={ingredient}
                  className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm"
                >
                  {ingredient}

                  <button
                    type="button"
                    onClick={() =>
                      removeIngredient(ingredient)
                    }
                    className="text-gray-500 transition hover:text-black"
                  >
                    <X size={15} />
                  </button>
                </span>
              ))}

            </div>
          )}

          {/* FIND BUTTON */}

          <button
            type="button"
            onClick={findRecipes}
            disabled={
              loading || ingredients.length === 0
            }
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-black py-4 text-sm text-white transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Search size={18} />

            {loading
              ? "Finding recipes..."
              : "Find recipes I can make"}
          </button>

          {/* ERROR */}

          {error && (
            <p className="mt-4 text-center text-sm text-red-500">
              {error}
            </p>
          )}

        </div>

        {/* =================================================
            RESULTS
        ================================================= */}

        {recipes.length > 0 && (
          <div className="mt-16">

            <div className="mb-8">

              <p className="mb-2 text-sm uppercase tracking-[0.2em] text-gray-500">
                Your fridge results
              </p>

              <h2 className="text-3xl font-medium">
                You can make these
              </h2>

              <p className="mt-2 text-gray-500">
                Recipes matched with the ingredients you
                already have.
              </p>

            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

              {recipes.map((result, index) => {
                const recipe = getRecipe(result);

                if (!recipe?._id) {
                  return null;
                }

                return (
                  <div
                    key={recipe._id || index}
                    className="group overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >

                    {/* IMAGE */}

                    <Link
                      to={`/recipes/${recipe._id}`}
                      className="block"
                    >
                      <div className="relative aspect-4/3 overflow-hidden">

                        <img
                          src={recipe.image}
                          alt={recipe.title}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        />

                        {/* MATCH BADGE */}

                        {result.matchPercentage !==
                          undefined && (
                          <div className="absolute right-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-medium shadow-sm">
                            {result.matchPercentage}% match
                          </div>
                        )}

                      </div>
                    </Link>

                    {/* CONTENT */}

                    <div className="p-5">

                      {/* CUISINE + TIME */}

                      <div className="mb-3 flex items-center justify-between text-xs text-gray-500">

                        <span>
                          {recipe.cuisine || "International"}
                        </span>

                        <span className="flex items-center gap-1">
                          <Clock size={13} />

                          {recipe.cookTime || "—"}{" "}
                          {recipe.cookTime && "min"}
                        </span>

                      </div>

                      {/* TITLE */}

                      <Link
                        to={`/recipes/${recipe._id}`}
                        className="block"
                      >
                        <h3 className="text-xl font-medium transition group-hover:underline">
                          {recipe.title}
                        </h3>
                      </Link>

                      {/* DESCRIPTION */}

                      {recipe.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                          {recipe.description}
                        </p>
                      )}

                      {/* MATCH INFORMATION */}

                      {result.matchCount !== undefined && (
                        <div className="mt-5 rounded-2xl bg-gray-50 p-4">

                          <div className="flex items-center justify-between">

                            <span className="flex items-center gap-2 text-sm font-medium">
                              <ChefHat size={16} />
                              Ingredients matched
                            </span>

                            <span className="text-sm font-medium">
                              {result.matchCount}
                            </span>

                          </div>

                          {result.matchPercentage !==
                            undefined && (
                            <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">

                              <div
                                className="h-full rounded-full bg-black transition-all"
                                style={{
                                  width: `${Math.min(
                                    Number(
                                      result.matchPercentage
                                    ) || 0,
                                    100
                                  )}%`,
                                }}
                              />

                            </div>
                          )}

                        </div>
                      )}

                      {/* MATCHED INGREDIENTS */}

                      {result.matchedIngredients?.length >
                        0 && (
                        <div className="mt-4">

                          <p className="mb-2 text-xs font-medium text-gray-500">
                            You have:
                          </p>

                          <div className="flex flex-wrap gap-2">

                            {result.matchedIngredients.map(
                              (ingredient) => (
                                <span
                                  key={ingredient}
                                  className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                                >
                                  ✓ {ingredient}
                                </span>
                              )
                            )}

                          </div>

                        </div>
                      )}

                      {/* MISSING INGREDIENTS */}

                      {result.missingIngredients?.length >
                        0 && (
                        <div className="mt-4">

                          <p className="mb-2 text-xs font-medium text-gray-500">
                            You may need:
                          </p>

                          <div className="flex flex-wrap gap-2">

                            {result.missingIngredients
                              .slice(0, 5)
                              .map((ingredient) => (
                                <span
                                  key={ingredient}
                                  className="rounded-full bg-gray-50 px-3 py-1 text-xs text-gray-500"
                                >
                                  + {ingredient}
                                </span>
                              ))}

                          </div>

                        </div>
                      )}

                      {/* VIEW RECIPE */}

                      <Link
                        to={`/recipes/${recipe._id}`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-gray-200 py-3 text-sm font-medium transition hover:bg-black hover:text-white"
                      >
                        View recipe
                        <ArrowRight size={16} />
                      </Link>

                    </div>

                  </div>
                );
              })}

            </div>

          </div>
        )}

        {/* =================================================
            NO RESULTS
        ================================================= */}

        {!loading &&
          ingredients.length > 0 &&
          recipes.length === 0 &&
          !error && (
            <div className="mt-16 rounded-3xl border border-dashed border-gray-300 p-12 text-center">

              <Refrigerator
                size={35}
                className="mx-auto mb-4 text-gray-400"
              />

              <h2 className="text-2xl font-medium">
                No matching recipes found
              </h2>

              <p className="mt-2 text-gray-500">
                Try adding a few more ingredients.
              </p>

            </div>
          )}

      </div>
    </div>
  );
};

export default Fridge;