import axios from "axios";

// =====================================================
// API INSTANCE
// =====================================================

const API = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// =====================================================
// AUTH TOKEN
// =====================================================

API.interceptors.request.use(
  (config) => {
    const token =
      localStorage.getItem("recipevault_token") ||
      localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// =====================================================
// AUTH
// =====================================================

export const registerUser = async (data) => {
  const response = await API.post(
    "/auth/register",
    data
  );

  return response.data;
};

export const loginUser = async (data) => {
  const response = await API.post(
    "/auth/login",
    data
  );

  return response.data;
};

// =====================================================
// RECIPES
// =====================================================

// GET /api/recipes

export const getRecipes = async (params = {}) => {
  const response = await API.get(
    "/recipes",
    {
      params,
    }
  );

  return response.data;
};

// GET /api/recipes/:id

export const getRecipeById = async (id) => {
  const response = await API.get(
    `/recipes/${id}`
  );

  return response.data;
};

// GET /api/recipes/search

export const searchRecipes = async (query) => {
  const response = await API.get(
    "/recipes/search",
    {
      params: {
        q: query,
      },
    }
  );

  return response.data;
};

// GET /api/recipes/filters

export const getRecipeFilters = async () => {
  const response = await API.get(
    "/recipes/filters"
  );

  return response.data;
};

// =====================================================
// OLD RECIPE MATCHING
// POST /api/recipes/match
//
// Keep this function because your existing backend
// recipeController.js still contains matchRecipes.
// =====================================================

export const matchRecipes = async (
  ingredients
) => {
  const response = await API.post(
    "/recipes/match",
    {
      ingredients,
    }
  );

  return response.data;
};

// =====================================================
// SMART INGREDIENT MATCHING
// POST /api/ingredient-matching/match
//
// Connected to:
//
// ingredientMatchingRoutes.js
//
// router.post(
//   "/match",
//   authMiddleware,
//   matchRecipesFromIngredients
// );
//
// =====================================================

export const matchRecipesFromIngredients = async (
  ingredients,
  limit = 20
) => {
  const response = await API.post(
    "/ingredient-matching/match",
    {
      ingredients,
      limit,
    }
  );

  return response.data;
};

// =====================================================
// KITCHEN
// =====================================================

export const getKitchen = async () => {
  const response = await API.get(
    "/kitchen"
  );

  return response.data;
};

export const addKitchenIngredient = async (
  data
) => {
  const response = await API.post(
    "/kitchen/ingredient",
    data
  );

  return response.data;
};

export const removeKitchenIngredient = async (
  type,
  ingredientId
) => {
  const response = await API.delete(
    "/kitchen/ingredient",
    {
      data: {
        type,
        ingredientId,
      },
    }
  );

  return response.data;
};

// =====================================================
// FAVORITES
// =====================================================

export const getFavorites = async () => {
  const response = await API.get(
    "/favorites"
  );

  return response.data;
};

export const addFavorite = async (
  recipeId
) => {
  const response = await API.post(
    "/favorites",
    {
      recipeId,
    }
  );

  return response.data;
};

export const removeFavorite = async (
  recipeId
) => {
  const response = await API.delete(
    `/favorites/${recipeId}`
  );

  return response.data;
};

// =====================================================
// DEFAULT EXPORT
// =====================================================

export default API;