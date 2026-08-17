import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";

const Welcome = () => {
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [featuredRecipes, setFeaturedRecipes] = useState([]);
  const [loading, setLoading] = useState(true);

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

    navigate(
      `/discover?search=${encodeURIComponent(value)}`
    );
  };

  // =====================================================
  // CATEGORIES
  // =====================================================

  const categories = [
    {
      name: "Breakfast",
      value: "Breakfast",
      description: "Start your day right",
    },
    {
      name: "Lunch",
      value: "Lunch",
      description: "Simple midday meals",
    },
    {
      name: "Dinner",
      value: "Dinner",
      description: "Meals worth making",
    },
    {
      name: "Desserts",
      value: "Dessert",
      description: "Something sweet",
    },
  ];

  // =====================================================
  // CUISINES
  // =====================================================

  const cuisines = [
    "Indian",
    "Italian",
    "Mexican",
    "Chinese",
    "American",
    "Japanese",
  ];

  // =====================================================
  // LOAD FEATURED RECIPES
  // =====================================================

  useEffect(() => {
    const loadFeaturedRecipes = async () => {
      try {
        setLoading(true);

        const response = await API.get("/recipes", {
          params: {
            page: 1,
            limit: 4,
          },
        });

        console.log(
          "Featured recipes response:",
          response.data
        );

        const data = response.data;

        if (!data.success) {
          throw new Error(
            data.message ||
              "Unable to load featured recipes."
          );
        }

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

    loadFeaturedRecipes();
  }, []);

  // =====================================================
  // PAGE
  // =====================================================

  return (
    <main className="min-h-screen bg-[#f8f7f3] text-[#171717]">

      {/* =================================================
          HERO
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 pb-20 pt-20 lg:px-10 lg:pb-28 lg:pt-28">

        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">

          {/* HERO TEXT */}

          <div>

            <p className="text-sm uppercase tracking-[0.3em] text-gray-400">
              Discover something delicious
            </p>

            <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Recipes worth saving.
              <br />
              Meals worth making.
            </h1>

            <p className="mt-7 max-w-xl text-base leading-7 text-gray-500 sm:text-lg">
              Discover recipes, save your favorites,
              organize your collections and find dishes
              you'll actually want to cook.
            </p>

            {/* SEARCH */}

            <form
              onSubmit={handleSearch}
              className="mt-9 flex max-w-2xl overflow-hidden rounded-full border border-black/10 bg-white p-1 shadow-sm"
            >

              <input
                type="text"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search recipes, ingredients or cuisines..."
                className="min-w-0 flex-1 bg-transparent px-5 py-3.5 text-sm outline-none"
              />

              <button
                type="submit"
                className="rounded-full bg-black px-7 py-3.5 text-sm font-medium text-white transition hover:bg-black/80"
              >
                Search
              </button>

            </form>

            {/* QUICK LINKS */}

            <div className="mt-6 flex flex-wrap gap-2">

              <Link
                to="/discover"
                className="rounded-full bg-white px-4 py-2 text-xs text-gray-600 shadow-sm transition hover:bg-black hover:text-white"
              >
                Explore all
              </Link>

              <Link
                to="/discover?difficulty=Easy"
                className="rounded-full bg-white px-4 py-2 text-xs text-gray-600 shadow-sm transition hover:bg-black hover:text-white"
              >
                Easy recipes
              </Link>

              <Link
                to="/discover?maxCookTime=30"
                className="rounded-full bg-white px-4 py-2 text-xs text-gray-600 shadow-sm transition hover:bg-black hover:text-white"
              >
                Under 30 min
              </Link>

            </div>

          </div>

          {/* HERO IMAGE */}

          <div className="relative overflow-hidden rounded-2rem">

            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=85"
              alt="Fresh healthy meal"
              className="h-480px w-full object-cover sm:h-560px"
            />

            <div className="absolute inset-x-5 bottom-5 rounded-3xl bg-white/90 p-5 backdrop-blur-md sm:inset-x-7 sm:bottom-7">

              <p className="text-xs uppercase tracking-[0.2em] text-gray-400">
                RecipeVault
              </p>

              <p className="mt-2 text-xl font-semibold">
                Find something you'll love.
              </p>

              <p className="mt-1 text-sm text-gray-500">
                Explore hundreds of recipes from around
                the world.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* =================================================
          CATEGORIES
      ================================================= */}

      <section className="border-y border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-16 lg:px-10">

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

            <div>

              <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
                Browse
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                What are you craving?
              </h2>

            </div>

            <Link
              to="/discover"
              className="text-sm underline underline-offset-4"
            >
              View all recipes →
            </Link>

          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {categories.map((category) => (
              <Link
                key={category.value}
                to={`/discover?mealType=${encodeURIComponent(
                  category.value
                )}`}
                className="group rounded-3xl border border-black/10 bg-[#f8f7f3] p-6 transition hover:-translate-y-1 hover:bg-black hover:text-white"
              >

                <p className="text-xl font-semibold">
                  {category.name}
                </p>

                <p className="mt-2 text-sm text-gray-500 group-hover:text-gray-300">
                  {category.description}
                </p>

                <span className="mt-8 block text-sm">
                  Explore →
                </span>

              </Link>
            ))}

          </div>

        </div>

      </section>

      {/* =================================================
          CUISINES
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
          Explore flavors
        </p>

        <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">

          <h2 className="text-3xl font-semibold tracking-tight">
            Cook around the world.
          </h2>

          <Link
            to="/discover"
            className="text-sm underline underline-offset-4"
          >
            Explore cuisines →
          </Link>

        </div>

        <div className="mt-8 flex flex-wrap gap-3">

          {cuisines.map((cuisine) => (
            <Link
              key={cuisine}
              to={`/discover?cuisine=${encodeURIComponent(
                cuisine
              )}`}
              className="rounded-full border border-black/10 bg-white px-6 py-3 text-sm transition hover:bg-black hover:text-white"
            >
              {cuisine}
            </Link>
          ))}

        </div>

      </section>

      {/* =================================================
          FEATURED RECIPES
      ================================================= */}

      <section className="border-t border-black/10 bg-white">

        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

          <div className="flex items-end justify-between">

            <div>

              <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
                Fresh ideas
              </p>

              <h2 className="mt-2 text-3xl font-semibold tracking-tight">
                Recipes worth trying
              </h2>

            </div>

            <Link
              to="/discover"
              className="hidden text-sm underline underline-offset-4 sm:block"
            >
              See all →
            </Link>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

              {Array.from({ length: 4 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-3xl bg-[#f8f7f3]"
                  >

                    <div className="aspect-4/3 animate-pulse bg-gray-200" />

                    <div className="space-y-3 p-5">

                      <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />

                      <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />

                      <div className="h-4 w-full animate-pulse rounded bg-gray-200" />

                    </div>

                  </div>
                )
              )}

            </div>
          )}

          {/* NO RECIPES */}

          {!loading &&
            featuredRecipes.length === 0 && (
              <div className="mt-9 rounded-3xl border border-dashed border-gray-300 bg-[#f8f7f3] px-6 py-16 text-center">

                <h3 className="text-2xl font-semibold">
                  No featured recipes available
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Explore all recipes to discover
                  something delicious.
                </p>

                <Link
                  to="/discover"
                  className="mt-7 inline-flex rounded-full bg-black px-7 py-3.5 text-sm font-medium text-white transition hover:bg-gray-800"
                >
                  Explore recipes
                </Link>

              </div>
            )}

          {/* RECIPES */}

          {!loading &&
            featuredRecipes.length > 0 && (
              <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

                {featuredRecipes.map((recipe) => (

                  <Link
                    key={recipe._id}
                    to={`/recipe/${recipe._id}`}
                    className="group overflow-hidden rounded-3xl bg-[#f8f7f3] transition hover:-translate-y-1 hover:shadow-lg"
                  >

                    <div className="aspect-4/3 overflow-hidden">

                      <img
                        src={
                          recipe.image ||
                          "/food-placeholder.jpg"
                        }
                        alt={recipe.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        onError={(event) => {
                          event.currentTarget.src =
                            "/food-placeholder.jpg";
                        }}
                      />

                    </div>

                    <div className="p-5">

                      <div className="flex items-center justify-between text-xs text-gray-500">

                        <span>
                          {recipe.cuisine ||
                            "Recipe"}
                        </span>

                        <span>
                          {recipe.cookTime
                            ? `${recipe.cookTime} min`
                            : ""}
                        </span>

                      </div>

                      <h3 className="mt-3 line-clamp-2 text-lg font-semibold">
                        {recipe.title ||
                          "Untitled Recipe"}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                        {recipe.description ||
                          "A delicious recipe waiting to be discovered."}
                      </p>

                    </div>

                  </Link>

                ))}

              </div>
            )}

          <Link
            to="/discover"
            className="mt-8 block text-center text-sm underline underline-offset-4 sm:hidden"
          >
            See all recipes →
          </Link>

        </div>

      </section>

      {/* =================================================
          CTA
      ================================================= */}

      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">

        <div className="rounded-2rem bg-black px-7 py-14 text-white sm:px-12 sm:py-16">

          <p className="text-sm uppercase tracking-[0.25em] text-white/50">
            Your recipe collection
          </p>

          <div className="mt-4 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">

            <div>

              <h2 className="max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">
                Save the recipes you actually want to make.
              </h2>

              <p className="mt-5 max-w-xl leading-7 text-white/60">
                Build your personal collection and
                discover new meals based on what you love.
              </p>

            </div>

            <Link
              to="/discover"
              className="w-fit rounded-full bg-white px-7 py-3.5 text-sm font-medium text-black transition hover:bg-white/90"
            >
              Start exploring
            </Link>

          </div>

        </div>

      </section>

      {/* =================================================
          FOOTER
      ================================================= */}

      <footer className="border-t border-black/10">

        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-8 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between lg:px-10">

          <p>
            © 2026 RecipeVault
          </p>

          <div className="flex gap-5">

            <Link
              to="/discover"
              className="hover:text-black"
            >
              Discover
            </Link>

            <Link
              to="/register"
              className="hover:text-black"
            >
              Create account
            </Link>

          </div>

        </div>

      </footer>

    </main>
  );
};

export default Welcome;