import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChefHat,
  Clock3,
  Heart,
  Leaf,
  Search,
  Sparkles,
  Utensils,
  Refrigerator,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

const Welcome = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [indianRecipes, setIndianRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [indianLoading, setIndianLoading] = useState(true);

  // =====================================================
  // SEARCH
  // =====================================================

  const handleSearch = (event) => {
    event.preventDefault();

    const value = search.trim();

    if (!value) {
      navigate("/discover");
      return;
    }

    navigate(`/discover?search=${encodeURIComponent(value)}`);
  };

  // =====================================================
  // QUICK CATEGORIES
  // =====================================================

  const categories = [
    {
      name: "Vegetarian",
      icon: "🥦",
      description: "Fresh and wholesome meals",
      query: "Vegetarian",
    },
    {
      name: "North Indian",
      icon: "🥘",
      description: "Rich curries and classics",
      query: "North Indian",
    },
    {
      name: "South Indian",
      icon: "🌴",
      description: "Dosa, idli and more",
      query: "South Indian",
    },
    {
      name: "Desserts",
      icon: "🍰",
      description: "Sweet treats to finish",
      query: "Dessert",
    },
  ];

  // =====================================================
  // POPULAR CUISINES
  // =====================================================

  const cuisines = [
    { name: "Indian", emoji: "🇮🇳" },
    { name: "Italian", emoji: "🍝" },
    { name: "Chinese", emoji: "🥢" },
    { name: "Mexican", emoji: "🌮" },
    { name: "Thai", emoji: "🍜" },
    { name: "Japanese", emoji: "🍱" },
  ];

  // =====================================================
  // LOAD RECIPES
  // =====================================================

  useEffect(() => {
    const loadRecipes = async () => {
      try {
        setLoading(true);

        const response = await API.get("/recipes", {
          params: {
            page: 1,
            limit: 4,
          },
        });

        const data = response.data;

        setFeaturedRecipes(
          Array.isArray(data.recipes)
            ? data.recipes
            : []
        );
      } catch (error) {
        console.error(
          "Failed to load featured recipes:",
          error.response?.data || error
        );

        setFeaturedRecipes([]);
      } finally {
        setLoading(false);
      }
    };

    loadRecipes();
  }, []);

  // =====================================================
  // LOAD INDIAN RECIPES
  // =====================================================

  useEffect(() => {
    const loadIndianRecipes = async () => {
      try {
        setIndianLoading(true);

        const response = await API.get("/recipes", {
          params: {
            page: 1,
            limit: 8,
            cuisine: "Indian",
          },
        });

        const data = response.data;

        setIndianRecipes(
          Array.isArray(data.recipes)
            ? data.recipes
            : []
        );
      } catch (error) {
        console.error(
          "Failed to load Indian recipes:",
          error.response?.data || error
        );

        setIndianRecipes([]);
      } finally {
        setIndianLoading(false);
      }
    };

    loadIndianRecipes();
  }, []);

  // =====================================================
  // RECIPE CARD
  // =====================================================

  const RecipeCard = ({ recipe }) => {
    return (
      <Link
        to={`/recipes/${recipe._id}`}
        className="group block overflow-hidden rounded-[28px] border border-black/0.06 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
      >
        <div className="relative aspect-4/3 overflow-hidden bg-[#eeeade]">
          <img
            src={
              recipe.image ||
              "/food-placeholder.jpg"
            }
            alt={recipe.title || "Recipe"}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.src =
                "/food-placeholder.jpg";
            }}
          />

          <button
            type="button"
            onClick={(event) => event.preventDefault()}
            className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-gray-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-red-500"
            aria-label="Favorite recipe"
          >
            <Heart size={17} />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-3 text-xs text-gray-500">
            <span>
              {recipe.cuisine || "Recipe"}
            </span>

            {recipe.cookTime && (
              <span className="flex items-center gap-1">
                <Clock3 size={13} />
                {recipe.cookTime} min
              </span>
            )}
          </div>

          <h3 className="mt-2 line-clamp-2 text-lg font-semibold text-[#18351f]">
            {recipe.title || "Untitled Recipe"}
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
            {recipe.description ||
              "A delicious recipe waiting to be discovered."}
          </p>

          <div className="mt-4 flex items-center justify-between">
            <span className="rounded-full bg-[#edf5e5] px-3 py-1 text-xs font-medium text-[#367438]">
              {recipe.category ||
                recipe.mealType ||
                "Homestyle"}
            </span>

            {recipe.rating && (
              <span className="text-xs font-medium text-[#9a6a18]">
                ★ {recipe.rating}
              </span>
            )}
          </div>
        </div>
      </Link>
    );
  };

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f7f3e8] text-[#18351f]">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="px-5 pb-14 pt-10 sm:px-8 lg:px-12 lg:pb-20 lg:pt-16">
        <div className="mx-auto max-w-7xl">

          <div className="grid overflow-hidden rounded-[38px] bg-[#e9f0dc] lg:grid-cols-[0.95fr_1.05fr]">

            {/* HERO TEXT */}

            <div className="flex flex-col justify-center px-7 py-12 sm:px-12 lg:px-14 lg:py-16">

              <div className="mb-6 flex w-fit items-center gap-2 rounded-full bg-white/70 px-4 py-2 text-xs font-medium text-[#39703b]">
                <Sparkles size={14} />
                Smart recipe discovery
              </div>

              <h1 className="max-w-xl text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                What are you
                <span className="block text-[#397d3b]">
                  cooking today?
                </span>
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 text-gray-600 sm:text-lg">
                Discover delicious recipes, find meals
                using the ingredients you already have,
                and build a collection of dishes you'll
                actually want to cook.
              </p>

              {/* SEARCH */}

              <form
                onSubmit={handleSearch}
                className="mt-8 flex max-w-xl overflow-hidden rounded-full border border-black/10 bg-white p-1.5 shadow-sm"
              >
                <div className="flex min-w-0 flex-1 items-center">
                  <Search
                    size={18}
                    className="ml-4 shrink-0 text-gray-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    placeholder="Search recipes, ingredients..."
                    className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-sm outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-full bg-[#398034] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#2f6d30]"
                >
                  Search
                  <ArrowRight size={16} />
                </button>
              </form>

              {/* QUICK LINKS */}

              <div className="mt-5 flex flex-wrap gap-2">
                <Link
                  to="/discover?maxCookTime=30"
                  className="rounded-full bg-white px-4 py-2 text-xs text-gray-600 transition hover:bg-[#398034] hover:text-white"
                >
                  Quick meals
                </Link>

                <Link
                  to="/discover?cuisine=Indian"
                  className="rounded-full bg-white px-4 py-2 text-xs text-gray-600 transition hover:bg-[#398034] hover:text-white"
                >
                  Indian recipes
                </Link>

                <Link
                  to="/discover?category=Dessert"
                  className="rounded-full bg-white px-4 py-2 text-xs text-gray-600 transition hover:bg-[#398034] hover:text-white"
                >
                  Desserts
                </Link>
              </div>
            </div>

            {/* HERO IMAGE */}

            <div className="relative min-h-420px lg:min-h-560px">
              <img
                src="https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1400&q=85"
                alt="Indian food"
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-linear-to-t from-black/45 via-transparent to-transparent" />

              <div className="absolute bottom-6 left-6 right-6 rounded-[26px] bg-white/90 p-5 shadow-lg backdrop-blur-md sm:left-8 sm:right-8">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
                  RecipeVault
                </p>

                <p className="mt-2 text-xl font-semibold text-[#18351f]">
                  Discover. Personalize. Cook. Enjoy.
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  From everyday Indian classics to
                  exciting new flavors.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =================================================
          ACTION CARDS
      ================================================= */}

      <section className="px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="grid gap-4 sm:grid-cols-3">

            <Link
              to="/fridge"
              className="group rounded-[28px] bg-[#dfead0] p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#398034] text-white">
                <Leaf size={21} />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Find with ingredients
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Tell us what's in your kitchen and
                discover recipes you can make.
              </p>

              <span className="mt-5 flex items-center gap-2 text-sm font-medium text-[#367438]">
                Find recipes
                <ArrowRight size={15} />
              </span>
            </Link>

            <Link
              to="/discover"
              className="group rounded-[28px] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f7e6bd] text-[#8a6119]">
                <Sparkles size={21} />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                Discover something new
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Explore cuisines, categories and
                recipes curated for every craving.
              </p>

              <span className="mt-5 flex items-center gap-2 text-sm font-medium text-[#367438]">
                Explore recipes
                <ArrowRight size={15} />
              </span>
            </Link>

            <Link
              to="/kitchen"
              className="group rounded-[28px] bg-[#f4e6c9] p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffffff] text-[#39703b]">
                <Refrigerator size={21} />
              </div>

              <h3 className="mt-5 text-lg font-semibold">
                My Kitchen
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-600">
                Keep track of what you have and get
                better recommendations.
              </p>

              <span className="mt-5 flex items-center gap-2 text-sm font-medium text-[#367438]">
                Open kitchen
                <ArrowRight size={15} />
              </span>
            </Link>

          </div>
        </div>
      </section>

      {/* =================================================
          CATEGORIES
      ================================================= */}

      <section className="px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-gray-400">
                Browse your way
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                What are you craving?
              </h2>
            </div>

            <Link
              to="/discover"
              className="flex items-center gap-2 text-sm font-medium text-[#367438]"
            >
              View all
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.name}
                to={`/discover?category=${encodeURIComponent(
                  category.query
                )}`}
                className="group rounded-[28px] border border-black/0.06 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:bg-[#398034] hover:text-white hover:shadow-xl"
              >
                <span className="text-3xl">
                  {category.icon}
                </span>

                <h3 className="mt-5 text-xl font-semibold">
                  {category.name}
                </h3>

                <p className="mt-2 text-sm leading-6 text-gray-500 group-hover:text-white/75">
                  {category.description}
                </p>

                <div className="mt-7 flex items-center gap-2 text-sm font-medium">
                  Explore
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* =================================================
          INDIAN RECIPES
      ================================================= */}

      <section className="border-y border-black/0.06 bg-[#fbfaf5] px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2 text-sm font-medium text-[#397d3b]">
                <span>🇮🇳</span>
                Indian kitchen
              </div>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Indian recipes you'll love
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-500">
                From comforting North Indian curries to
                South Indian classics and irresistible
                street food.
              </p>
            </div>

            <Link
              to="/discover?cuisine=Indian"
              className="flex items-center gap-2 text-sm font-medium text-[#367438]"
            >
              Explore Indian recipes
              <ArrowRight size={15} />
            </Link>
          </div>

          {indianLoading ? (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-[28px] bg-white"
                >
                  <div className="aspect-4/3 animate-pulse bg-gray-200" />

                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : indianRecipes.length > 0 ? (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {indianRecipes.slice(0, 4).map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                />
              ))}
            </div>
          ) : (
            <div className="mt-9 rounded-[28px] border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#edf5e5]">
                🇮🇳
              </div>

              <h3 className="mt-4 text-xl font-semibold">
                Indian recipes are coming soon
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
                Your database currently doesn't have
                recipes matching the Indian cuisine filter.
              </p>

              <Link
                to="/discover"
                className="mt-6 inline-flex rounded-full bg-[#398034] px-6 py-3 text-sm font-medium text-white"
              >
                Explore all recipes
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* =================================================
          FEATURED RECIPES
      ================================================= */}

      <section className="px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-gray-400">
                Fresh ideas
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
                Recipes worth trying
              </h2>
            </div>

            <Link
              to="/discover"
              className="hidden items-center gap-2 text-sm font-medium text-[#367438] sm:flex"
            >
              See all
              <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-[28px] bg-white"
                >
                  <div className="aspect-4/3 animate-pulse bg-gray-200" />

                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 animate-pulse rounded bg-gray-200" />
                    <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          ) : featuredRecipes.length > 0 ? (
            <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredRecipes.map((recipe) => (
                <RecipeCard
                  key={recipe._id}
                  recipe={recipe}
                />
              ))}
            </div>
          ) : (
            <div className="mt-9 rounded-[28px] bg-white px-6 py-14 text-center">
              <ChefHat
                size={36}
                className="mx-auto text-[#398034]"
              />

              <h3 className="mt-4 text-xl font-semibold">
                No recipes found
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Head over to Discover to explore recipes.
              </p>

              <Link
                to="/discover"
                className="mt-6 inline-flex rounded-full bg-[#398034] px-6 py-3 text-sm font-medium text-white"
              >
                Discover recipes
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* =================================================
          POPULAR CUISINES
      ================================================= */}

      <section className="px-5 pb-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="rounded-[34px] bg-[#e4edd8] px-7 py-10 sm:px-10">

            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.25em] text-[#648061]">
                  Explore flavors
                </p>

                <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                  Cook around the world
                </h2>
              </div>

              <p className="max-w-md text-sm leading-6 text-gray-600">
                Explore recipes from different cuisines
                and discover your next favorite meal.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {cuisines.map((cuisine) => (
                <Link
                  key={cuisine.name}
                  to={`/discover?cuisine=${encodeURIComponent(
                    cuisine.name
                  )}`}
                  className="flex flex-col items-center rounded-24px bg-white px-4 py-5 text-center transition hover:-translate-y-1 hover:shadow-md"
                >
                  <span className="text-3xl">
                    {cuisine.emoji}
                  </span>

                  <span className="mt-3 text-sm font-medium">
                    {cuisine.name}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================
          ABOUT RECIPEVAULT
      ================================================= */}

      <section className="px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">

          <div className="grid overflow-hidden rounded-[36px] bg-[#18351f] text-white lg:grid-cols-[1.1fr_0.9fr]">

            <div className="px-7 py-12 sm:px-12 lg:px-14 lg:py-16">

              <p className="text-xs font-medium uppercase tracking-[0.25em] text-white/45">
                About RecipeVault
              </p>

              <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Your personal space for discovering delicious recipes.
              </h2>

              <p className="mt-6 max-w-2xl text-sm leading-7 text-white/65 sm:text-base">
                RecipeVault makes it easier to find something
                you'll love — from quick weekday meals to
                comforting classics and exciting new dishes.
                Explore recipes, discover new flavors, and
                get recommendations based on what you have
                and what you enjoy.
              </p>

              <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-white/85 sm:text-base">
                Whether you're an experienced cook or just
                figuring out what to make for dinner,
                RecipeVault turns "What should I eat?" into
                "I know exactly what I want!"
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/discover"
                  className="rounded-full bg-white px-6 py-3 text-sm font-medium text-[#18351f] transition hover:bg-white/90"
                >
                  Start exploring
                </Link>

                <Link
                  to="/fridge"
                  className="rounded-full border border-white/20 px-6 py-3 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  Find with ingredients
                </Link>
              </div>
            </div>

            <div className="flex items-center justify-center bg-[#234c2c] px-7 py-12 sm:px-12 lg:px-10">
              <div className="max-w-sm">

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-24px bg-white/10 p-5">
                    <Utensils size={23} />
                    <p className="mt-4 text-lg font-semibold">
                      Discover
                    </p>
                    <p className="mt-1 text-xs text-white/55">
                      Explore new flavors
                    </p>
                  </div>

                  <div className="rounded-24px bg-white/10 p-5">
                    <Leaf size={23} />
                    <p className="mt-4 text-lg font-semibold">
                      Personalize
                    </p>
                    <p className="mt-1 text-xs text-white/55">
                      Match your preferences
                    </p>
                  </div>

                  <div className="rounded-24px bg-white/10 p-5">
                    <ChefHat size={23} />
                    <p className="mt-4 text-lg font-semibold">
                      Cook
                    </p>
                    <p className="mt-1 text-xs text-white/55">
                      Make something great
                    </p>
                  </div>

                  <div className="rounded-24px bg-white/10 p-5">
                    <Heart size={23} />
                    <p className="mt-4 text-lg font-semibold">
                      Enjoy
                    </p>
                    <p className="mt-1 text-xs text-white/55">
                      Save what you love
                    </p>
                  </div>
                </div>

                <p className="mt-6 text-center text-sm font-medium text-white/60">
                  Discover. Personalize. Cook. Enjoy. 🍴
                </p>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* =================================================
          FOOTER
      ================================================= */}

      <footer className="border-t border-black/[0.07] px-5 py-8 sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">

          <p>
            © 2026 RecipeVault
          </p>

          <div className="flex flex-wrap gap-5">
            <Link
              to="/discover"
              className="transition hover:text-[#18351f]"
            >
              Discover
            </Link>

            <Link
              to="/favorites"
              className="transition hover:text-[#18351f]"
            >
              Favorites
            </Link>

            <Link
              to="/kitchen"
              className="transition hover:text-[#18351f]"
            >
              My Kitchen
            </Link>
          </div>

        </div>
      </footer>

    </main>
  );
};

export default Welcome;