# 🍳 RecipeVault

RecipeVault is a smart recipe discovery and recommendation web application that helps users discover recipes, manage ingredients available in their kitchen, save favorite recipes, and find recipes based on available ingredients.

The project combines a modern React frontend with a Node.js/Express backend and MongoDB database.

---

## ✨ Features

### 🔐 Authentication

- User registration
- User login
- JWT-based authentication
- Protected user features
- Logout functionality

### 🔎 Recipe Discovery

- Browse recipes
- Search recipes
- View detailed recipe information
- Filter recipes by available recipe attributes
- Recipe categories and cuisines

### ❤️ Favorites

- Save recipes to favorites
- Remove recipes from favorites
- View saved recipes
- Favorite status on recipe details

### 🧊 Smart Kitchen

- Add ingredients to your kitchen
- Manage available ingredients
- Remove ingredients
- Use available ingredients to find matching recipes

### 🤖 Smart Ingredient Matching

RecipeVault can match recipes with ingredients available in the user's kitchen.

The ingredient matching system considers the ingredients provided by the user and returns recipes that can be prepared with those ingredients.

### 🍽️ Recipe Details

Each recipe can display:

- Recipe image
- Title
- Description
- Cuisine
- Category
- Meal type
- Cooking time
- Servings
- Difficulty
- Ingredients
- Cooking instructions
- Nutrition information

### 📱 Responsive UI

The frontend is designed to work across:

- Desktop
- Tablet
- Mobile

---

## 🛠️ Tech Stack

### Frontend

- React
- Vite
- React Router
- Axios
- Tailwind CSS
- Lucide React

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt

### Development Tools

- VS Code
- Git
- GitHub
- npm

---

## 📁 Project Structure

```text
RecipeVault/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── RecipeCard.jsx
│   │   │   └── RecommendedRecipes.jsx
│   │   │
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── AuthProvider.jsx
│   │   │   └── useAuth.js
│   │   │
│   │   ├── pages/
│   │   │   ├── Welcome.jsx
│   │   │   ├── Discover.jsx
│   │   │   ├── RecipeDetails.jsx
│   │   │   ├── Favorites.jsx
│   │   │   ├── Fridge.jsx
│   │   │   ├── Kitchen.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   │
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── favoriteController.js
│   │   ├── ingredientMatchingController.js
│   │   ├── kitchenController.js
│   │   ├── recipeController.js
│   │   └── recommendationController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Recipe.js
│   │   ├── Collection.js
│   │   ├── GroceryList.js
│   │   └── MealPlan.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── recipeRoutes.js
│   │   ├── kitchenRoutes.js
│   │   ├── ingredientMatchingRoutes.js
│   │   ├── favoriteRoutes.js
│   │   └── recommendationRoutes.js
│   │
│   ├── services/
│   │   └── recommendationService.js
│   │
│   ├── utils/
│   │   └── ingredientNormalizer.js
│   │
│   ├── scripts/
│   │   └── normalizeRecipes.js
│   │
│   ├── seed.js
│   ├── seedRecipes.js
│   ├── fetchRecipes.js
│   ├── checkRecipes.js
│   ├── server.js
│   └── package.json
│
├── .gitignore
├── README.md
└── package.json
```
