import { useEffect, useState } from "react";
import { Clock, Heart, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "../services/api";

const RecipeCard = ({ recipe }) => {
  const navigate = useNavigate();

  // =====================================================
  // RECIPE ID
  // =====================================================

  const recipeId =
    recipe?._id ||
    recipe?.id ||
    recipe?.recipeId;

  // =====================================================
  // STATE
  // =====================================================

  const [isFavorite, setIsFavorite] = useState(false);
  const [loadingFavorite, setLoadingFavorite] = useState(false);

  // =====================================================
  // CHECK FAVORITE
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const checkFavorite = async () => {
      if (!recipeId) {
        return;
      }

      const token =
        localStorage.getItem("token") ||
        localStorage.getItem("recipevault_token");

      // User is not logged in
      if (!token) {
        if (!cancelled) {
          setIsFavorite(false);
        }

        return;
      }

      try {
        const response = await getFavorites();

        if (cancelled) {
          return;
        }

        const favorites = Array.isArray(response?.favorites)
          ? response.favorites
          : [];

        const found = favorites.some((favorite) => {
          const favoriteId =
            favorite?._id ||
            favorite?.id ||
            favorite?.recipeId?._id ||
            favorite?.recipeId;

          return String(favoriteId) === String(recipeId);
        });

        setIsFavorite(found);
      } catch (error) {
        if (!cancelled) {
          console.error(
            "Check favorite error:",
            error
          );
        }
      }
    };

    checkFavorite();

    return () => {
      cancelled = true;
    };
  }, [recipeId]);

  // =====================================================
  // TOGGLE FAVORITE
  // =====================================================

  const handleFavoriteClick = async (event) => {
    event.stopPropagation();

    if (!recipeId) {
      console.error("Recipe has no ID:", recipe);
      return;
    }

    if (loadingFavorite) {
      return;
    }

    const token =
      localStorage.getItem("token") ||
      localStorage.getItem("recipevault_token");

    // =================================================
    // LOGIN REQUIRED
    // =================================================

    if (!token) {
      alert("Please log in to save favorites.");
      navigate("/login");
      return;
    }

    try {
      setLoadingFavorite(true);

      // =================================================
      // REMOVE
      // =================================================

      if (isFavorite) {
        await removeFavorite(recipeId);

        setIsFavorite(false);

        return;
      }

      // =================================================
      // ADD
      // =================================================

      await addFavorite(recipeId);

      setIsFavorite(true);
    } catch (error) {
      console.error(
        "Favorite update error:",
        error
      );

      alert(
        error.response?.data?.message ||
          "Unable to update favorite."
      );
    } finally {
      setLoadingFavorite(false);
    }
  };

  // =====================================================
  // OPEN RECIPE
  // =====================================================

  const handleCardClick = () => {
    if (!recipeId) {
      console.error("Recipe has no ID:", recipe);
      return;
    }

    navigate(`/recipe/${recipeId}`);
  };

  // =====================================================
  // IMAGE
  // =====================================================

  const image =
    recipe?.image ||
    recipe?.imageUrl ||
    recipe?.thumbnail ||
    recipe?.photo ||
    "";

  // =====================================================
  // MATCH PERCENTAGE
  // =====================================================

  const matchPercentage =
    Number(recipe?.matchPercentage || 0);

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <article
      onClick={handleCardClick}
      className="group relative cursor-pointer overflow-hidden rounded-3xl border border-black/5 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
    >
      {/* IMAGE */}

      <div className="relative h-56 overflow-hidden bg-gray-100">
        {image ? (
          <img
            src={image}
            alt={recipe?.title || "Recipe"}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">
            No image
          </div>
        )}

        {/* MATCH BADGE */}

        {matchPercentage > 0 && (
          <div className="absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">
            {matchPercentage}% match
          </div>
        )}

        {/* FAVORITE BUTTON */}

        <button
          type="button"
          onClick={handleFavoriteClick}
          disabled={loadingFavorite}
          aria-label={
            isFavorite
              ? "Remove from favorites"
              : "Add to favorites"
          }
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Heart
            size={18}
            className={
              isFavorite
                ? "fill-black text-black"
                : "text-gray-600"
            }
          />
        </button>
      </div>

      {/* CONTENT */}

      <div className="p-5">
        <h3 className="line-clamp-2 text-lg font-semibold leading-6 text-[#111827]">
          {recipe?.title || "Untitled recipe"}
        </h3>

        {recipe?.description && (
          <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-500">
            {recipe.description}
          </p>
        )}

        {/* META */}

        <div className="mt-5 flex flex-wrap gap-4 text-xs text-gray-400">
          {recipe?.cookTime !== undefined &&
            recipe?.cookTime !== null && (
              <span className="flex items-center gap-1">
                <Clock size={14} />
                {recipe.cookTime} min
              </span>
            )}

          {recipe?.servings !== undefined &&
            recipe?.servings !== null && (
              <span className="flex items-center gap-1">
                <Users size={14} />
                {recipe.servings}
              </span>
            )}

          {recipe?.cuisine && (
            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-500">
              {recipe.cuisine}
            </span>
          )}
        </div>

        {/* MATCH BAR */}

        {matchPercentage > 0 && (
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs">
              <span className="text-gray-400">
                Ingredient match
              </span>

              <span className="font-semibold text-black">
                {matchPercentage}%
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
              <div
                className="h-full rounded-full bg-black transition-all duration-500"
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, matchPercentage)
                  )}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>
    </article>
  );
};

export default RecipeCard;