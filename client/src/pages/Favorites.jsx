import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

import RecipeCard from "../components/RecipeCard";
import API from "../services/api";

const Favorites = () => {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // =====================================================
  // LOAD FAVORITES
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const loadFavorites = async () => {
      try {
        setLoading(true);
        setError("");

        const token =
          localStorage.getItem("recipevault_token") ||
          localStorage.getItem("token");

        if (!token) {
          setError("Please log in to view your favorites.");
          return;
        }

        const response = await API.get("/favorites");

        if (cancelled) return;

        const data = response.data;

        const favoriteRecipes = Array.isArray(
          data?.favorites
        )
          ? data.favorites
          : [];

        setFavorites(favoriteRecipes);
      } catch (error) {
        if (cancelled) return;

        console.error("Load favorites error:", error);

        if (error.response?.status === 401) {
          setError(
            "Please log in to view your favorites."
          );
        } else {
          setError(
            error.response?.data?.message ||
              "Unable to load your favorites."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadFavorites();

    return () => {
      cancelled = true;
    };
  }, []);

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-16">
        <div className="mx-auto max-w-7xl">

          <div className="h-4 w-28 animate-pulse rounded bg-gray-200" />

          <div className="mt-4 h-10 w-64 animate-pulse rounded bg-gray-200" />

          <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded bg-gray-200" />

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-3xl bg-white shadow-sm"
              >
                <div className="h-56 animate-pulse bg-gray-200" />

                <div className="space-y-3 p-5">
                  <div className="h-5 animate-pulse rounded bg-gray-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
                  <div className="h-4 w-1/2 animate-pulse rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>

        </div>
      </main>
    );
  }

  // =====================================================
  // ERROR / LOGIN
  // =====================================================

  if (error) {
    const needsLogin =
      error.toLowerCase().includes("log in");

    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-16">
        <div className="mx-auto max-w-2xl rounded-3xl border border-black/10 bg-white p-12 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
            <Heart
              size={24}
              className="text-gray-500"
            />
          </div>

          <p className="mt-6 text-sm uppercase tracking-[0.2em] text-gray-400">
            Favorites
          </p>

          <h1 className="mt-3 text-3xl font-semibold">
            {needsLogin
              ? "Please log in"
              : "Something went wrong"}
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-500">
            {error}
          </p>

          {needsLogin ? (
            <Link
              to="/login"
              className="mt-7 inline-flex rounded-full bg-black px-7 py-3 text-sm font-medium text-white transition hover:bg-black/80"
            >
              Go to login
            </Link>
          ) : (
            <Link
              to="/discover"
              className="mt-7 inline-flex rounded-full bg-black px-7 py-3 text-sm font-medium text-white transition hover:bg-black/80"
            >
              Back to discover
            </Link>
          )}

        </div>
      </main>
    );
  }

  // =====================================================
  // EMPTY FAVORITES
  // =====================================================

  if (favorites.length === 0) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
            <Heart
              size={28}
              className="text-gray-500"
            />
          </div>

          <p className="mt-7 text-sm uppercase tracking-[0.2em] text-gray-400">
            Your collection
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight">
            No favorites yet
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-gray-500">
            Save recipes you love and they will
            appear here for easy access.
          </p>

          <Link
            to="/discover"
            className="mt-7 inline-flex rounded-full bg-black px-7 py-3 text-sm font-medium text-white transition hover:bg-black/80"
          >
            Discover recipes
          </Link>

        </div>
      </main>
    );
  }

  // =====================================================
  // FAVORITES PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f8f7f3] text-[#171717]">

      {/* =================================================
          HEADER
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 pb-10 pt-14 lg:px-10 lg:pt-20">

        <Link
          to="/discover"
          className="inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-black"
        >
          ← Back to discover
        </Link>

        <div className="mt-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <div>
            <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
              Saved recipes
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
              My favorites
            </h1>

            <p className="mt-4 max-w-xl text-base leading-7 text-gray-500">
              Your favorite recipes, all in one place.
            </p>
          </div>

          <p className="text-sm text-gray-500">
            {favorites.length}{" "}
            {favorites.length === 1
              ? "recipe"
              : "recipes"}
          </p>

        </div>

      </section>

      {/* =================================================
          RECIPE GRID
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-10">

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

          {favorites.map((favorite) => {

            /*
             * Some APIs return:
             *
             * favorite = recipe
             *
             * while others return:
             *
             * favorite = {
             *   recipeId: recipe
             * }
             *
             * Support both formats.
             */

            const recipe =
              favorite?.recipeId &&
              typeof favorite.recipeId === "object"
                ? favorite.recipeId
                : favorite;

            const recipeId =
              recipe?._id ||
              recipe?.id ||
              recipe?.recipeId;

            if (!recipeId) {
              return null;
            }

            return (
              <RecipeCard
                key={recipeId}
                recipe={recipe}
              />
            );
          })}

        </div>

      </section>

    </main>
  );
};

export default Favorites;