import { useEffect, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import RecipeCard from "./RecipeCard";

const API_URL = "http://localhost:5000/api/recommendations";

const RecommendedRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadRecommendations = async () => {
      try {
        const token = localStorage.getItem(
          "recipevault_token"
        );

        if (!token) {
          setLoading(false);
          return;
        }

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Unable to load recommendations."
          );
        }

        if (!cancelled) {
          setRecipes(
            Array.isArray(data.recommendations)
              ? data.recommendations
              : []
          );
        }
      } catch (error) {
        console.error(
          "Recommendation frontend error:",
          error
        );

        if (!cancelled) {
          setError(
            error.message ||
              "Unable to load recommendations."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadRecommendations();

    return () => {
      cancelled = true;
    };
  }, []);

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="mb-7">
          <div className="h-3 w-32 animate-pulse rounded bg-gray-200" />

          <div className="mt-3 h-8 w-64 animate-pulse rounded bg-gray-200" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map(
            (_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl bg-white"
              >
                <div className="aspect-4/3 animate-pulse bg-gray-200" />

                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />

                  <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />

                  <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                </div>
              </div>
            )
          )}
        </div>
      </section>
    );
  }

  // --------------------------------------------------
  // Error
  // --------------------------------------------------

  if (error) {
    return null;
  }

  // --------------------------------------------------
  // No recommendations
  // --------------------------------------------------

  if (recipes.length === 0) {
    return (
      <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
        <div className="rounded-3xl border border-black/10 bg-white p-10 text-center">
          <Sparkles
            size={28}
            className="mx-auto text-gray-400"
          />

          <h2 className="mt-4 text-xl font-semibold">
            Discover your favorites
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Favorite a few recipes and we'll start
            recommending recipes based on your taste.
          </p>

          <Link
            to="/discover"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-gray-800"
          >
            Explore recipes
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    );
  }

  // --------------------------------------------------
  // Recommendations
  // --------------------------------------------------

  return (
    <section className="mx-auto max-w-7xl px-6 py-14 lg:px-10">
      {/* Header */}

      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles
              size={17}
              className="text-gray-500"
            />

            <p className="text-xs uppercase tracking-[0.25em] text-gray-400">
              Personalized for you
            </p>
          </div>

          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-gray-900">
            Recommended for you
          </h2>

          <p className="mt-2 max-w-xl text-sm leading-6 text-gray-500">
            Recipes selected based on the dishes
            you've added to your favorites.
          </p>
        </div>

        <Link
          to="/discover"
          className="inline-flex items-center gap-2 text-sm font-medium text-gray-700 transition hover:text-black"
        >
          Discover more
          <ArrowRight size={16} />
        </Link>
      </div>

      {/* Recipe cards */}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {recipes.slice(0, 8).map((recipe) => (
          <RecipeCard
            key={recipe._id}
            recipe={recipe}
          />
        ))}
      </div>
    </section>
  );
};

export default RecommendedRecipes;