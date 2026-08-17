import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Trash2,
  Refrigerator,
  Package,
  Search,
  ChefHat,
  X,
} from "lucide-react";
import API from "../services/api";

// =====================================================
// INGREDIENT LIST
// =====================================================

const IngredientList = ({
  items,
  type,
  onRemove,
  removingId,
}) => {
  if (!items?.length) {
    return (
      <div className="rounded-2xl border border-dashed border-black/10 px-5 py-8 text-center">
        <p className="text-sm text-gray-400">
          No ingredients added yet.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {items.map((item) => (
        <div
          key={item._id}
          className="flex items-center justify-between rounded-2xl border border-black/5 bg-[#f8f7f3] px-4 py-3"
        >
          <div className="min-w-0">
            <p className="truncate text-sm font-medium capitalize text-gray-900">
              {item.name}
            </p>

            {item.quantity && (
              <p className="mt-1 text-xs text-gray-500">
                {item.quantity}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onRemove(type, item._id)}
            disabled={removingId === item._id}
            className="ml-4 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-400 transition hover:bg-red-50 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            title="Remove ingredient"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

// =====================================================
// MESSAGE
// =====================================================

const Message = ({ type, children, onClose }) => {
  const styles =
    type === "error"
      ? "bg-red-50 text-red-700"
      : "bg-green-50 text-green-700";

  return (
    <div
      className={`mt-7 flex items-center justify-between rounded-2xl px-4 py-3 text-sm ${styles}`}
    >
      <span>{children}</span>

      <button
        type="button"
        onClick={onClose}
        className="ml-4"
      >
        <X size={17} />
      </button>
    </div>
  );
};

// =====================================================
// KITCHEN
// =====================================================

const Kitchen = () => {
  const [fridge, setFridge] = useState([]);
  const [pantry, setPantry] = useState([]);

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const [type, setType] = useState("fridge");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removingId, setRemovingId] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // =====================================================
  // LOAD KITCHEN
  // =====================================================

  useEffect(() => {
    let cancelled = false;

    const loadKitchen = async () => {
      try {
        setError("");

        const response = await API.get("/kitchen");

        if (cancelled) return;

        const inventory = response.data || {};

        setFridge(
          Array.isArray(inventory.fridge)
            ? inventory.fridge
            : []
        );

        setPantry(
          Array.isArray(inventory.pantry)
            ? inventory.pantry
            : []
        );
      } catch (err) {
        if (cancelled) return;

        console.error(
          "Failed to load kitchen:",
          err
        );

        setError(
          err.response?.data?.message ||
            "Unable to load your kitchen."
        );
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadKitchen();

    return () => {
      cancelled = true;
    };
  }, []);

  // =====================================================
  // UPDATE INVENTORY
  // =====================================================

  const updateInventory = (inventory) => {
    setFridge(
      Array.isArray(inventory?.fridge)
        ? inventory.fridge
        : []
    );

    setPantry(
      Array.isArray(inventory?.pantry)
        ? inventory.pantry
        : []
    );
  };

  // =====================================================
  // ADD INGREDIENT
  // =====================================================

  const handleAddIngredient = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const trimmedName = name.trim();
    const trimmedQuantity = quantity.trim();

    if (!trimmedName) {
      setError("Please enter an ingredient name.");
      return;
    }

    try {
      setAdding(true);

      const response = await API.post(
        "/kitchen/ingredient",
        {
          type,
          name: trimmedName,
          quantity: trimmedQuantity,
        }
      );

      updateInventory(response.data?.inventory);

      setName("");
      setQuantity("");

      setSuccess(
        `${trimmedName} added to ${
          type === "fridge" ? "fridge" : "pantry"
        }.`
      );
    } catch (err) {
      console.error(
        "Failed to add ingredient:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to add ingredient."
      );
    } finally {
      setAdding(false);
    }
  };

  // =====================================================
  // REMOVE INGREDIENT
  // =====================================================

  const handleRemoveIngredient = async (
    ingredientType,
    ingredientId
  ) => {
    setError("");
    setSuccess("");

    try {
      setRemovingId(ingredientId);

      const response = await API.delete(
        "/kitchen/ingredient",
        {
          data: {
            type: ingredientType,
            ingredientId,
          },
        }
      );

      updateInventory(response.data?.inventory);

      setSuccess("Ingredient removed.");
    } catch (err) {
      console.error(
        "Failed to remove ingredient:",
        err
      );

      setError(
        err.response?.data?.message ||
          "Unable to remove ingredient."
      );
    } finally {
      setRemovingId(null);
    }
  };

  // =====================================================
  // TOTAL
  // =====================================================

  const totalIngredients =
    fridge.length + pantry.length;

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f8f7f3] px-6 py-12">
        <div className="mx-auto max-w-6xl">
          <div className="animate-pulse">
            <div className="h-4 w-24 rounded bg-gray-200" />

            <div className="mt-4 h-10 w-72 rounded bg-gray-200" />

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              <div className="h-64 rounded-3xl bg-gray-200" />
              <div className="h-64 rounded-3xl bg-gray-200" />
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
      <div className="mx-auto max-w-6xl">

        {/* HEADER */}

        <section>
          <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
            My kitchen
          </p>

          <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
                What's in your kitchen?
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-gray-500 sm:text-base">
                Keep track of the ingredients you already
                have and discover recipes you can make
                with them.
              </p>
            </div>

            <div className="rounded-2xl bg-white px-5 py-4 shadow-sm">
              <p className="text-xs uppercase tracking-wider text-gray-400">
                Total ingredients
              </p>

              <p className="mt-1 text-2xl font-semibold">
                {totalIngredients}
              </p>
            </div>
          </div>
        </section>

        {/* ERROR */}

        {error && (
          <Message
            type="error"
            onClose={() => setError("")}
          >
            {error}
          </Message>
        )}

        {/* SUCCESS */}

        {success && (
          <Message
            type="success"
            onClose={() => setSuccess("")}
          >
            {success}
          </Message>
        )}

        {/* ADD INGREDIENT */}

        <section className="mt-10 rounded-3xl border border-black/10 bg-white p-6 shadow-sm md:p-8">

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-black text-white">
              <Plus size={20} />
            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Add an ingredient
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Add ingredients to your fridge or pantry.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddIngredient}
            className="mt-7 grid gap-4 md:grid-cols-[1.4fr_1fr_0.8fr_auto]"
          >
            {/* NAME */}

            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Ingredient
              </label>

              <input
                type="text"
                value={name}
                onChange={(event) =>
                  setName(event.target.value)
                }
                placeholder="e.g. Tomatoes"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            {/* QUANTITY */}

            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Quantity
              </label>

              <input
                type="text"
                value={quantity}
                onChange={(event) =>
                  setQuantity(event.target.value)
                }
                placeholder="e.g. 5 pieces"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3 text-sm outline-none transition focus:border-black"
              />
            </div>

            {/* TYPE */}

            <div>
              <label className="text-xs font-medium uppercase tracking-wider text-gray-500">
                Store in
              </label>

              <select
                value={type}
                onChange={(event) =>
                  setType(event.target.value)
                }
                className="mt-2 w-full rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3 text-sm outline-none transition focus:border-black"
              >
                <option value="fridge">
                  Fridge
                </option>

                <option value="pantry">
                  Pantry
                </option>
              </select>
            </div>

            {/* ADD */}

            <div className="flex items-end">
              <button
                type="submit"
                disabled={adding || !name.trim()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-6 py-3 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50 md:w-auto"
              >
                <Plus size={17} />

                {adding ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        </section>

        {/* FRIDGE + PANTRY */}

        <section className="mt-8 grid gap-6 lg:grid-cols-2">

          {/* FRIDGE */}

          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm md:p-8">

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f8f7f3]">
                <Refrigerator size={21} />
              </div>

              <div>
                <h2 className="text-xl font-semibold">
                  Fridge
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {fridge.length}{" "}
                  {fridge.length === 1
                    ? "ingredient"
                    : "ingredients"}
                </p>
              </div>
            </div>

            <IngredientList
              items={fridge}
              type="fridge"
              onRemove={handleRemoveIngredient}
              removingId={removingId}
            />
          </div>

          {/* PANTRY */}

          <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm md:p-8">

            <div className="mb-7 flex items-center gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#f8f7f3]">
                <Package size={21} />
              </div>

              <div>
                <h2 className="text-xl font-semibold">
                  Pantry
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {pantry.length}{" "}
                  {pantry.length === 1
                    ? "ingredient"
                    : "ingredients"}
                </p>
              </div>
            </div>

            <IngredientList
              items={pantry}
              type="pantry"
              onRemove={handleRemoveIngredient}
              removingId={removingId}
            />
          </div>
        </section>

        {/* FIND RECIPES */}

        <section className="mt-8 overflow-hidden rounded-3xl bg-black p-7 text-white md:p-10">

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">

            <div className="flex items-start gap-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                <ChefHat size={23} />
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.25em] text-white/50">
                  What's next?
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                  Find recipes from your kitchen
                </h2>

                <p className="mt-3 max-w-xl text-sm leading-6 text-white/60">
                  Use the ingredients you already have
                  to discover recipes that match your
                  kitchen.
                </p>
              </div>
            </div>

            {totalIngredients > 0 ? (
              <Link
                to="/discover?from=kitchen"
                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-medium text-black transition hover:bg-white/90"
              >
                <Search size={17} />
                Find Recipes
              </Link>
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex w-fit shrink-0 cursor-not-allowed items-center gap-2 rounded-full bg-white/20 px-6 py-3.5 text-sm font-medium text-white/50"
              >
                <Search size={17} />
                Add Ingredients First
              </button>
            )}
          </div>
        </section>

        {/* EMPTY KITCHEN */}

        {totalIngredients === 0 && (
          <section className="mt-8 rounded-3xl border border-dashed border-black/10 bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f8f7f3]">
              <ChefHat size={24} />
            </div>

            <h2 className="mt-5 text-xl font-semibold">
              Your kitchen is empty
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              Add some ingredients above and we'll
              help you find recipes you can make with
              what you already have.
            </p>
          </section>
        )}

        <div className="h-16" />
      </div>
    </main>
  );
};

export default Kitchen;