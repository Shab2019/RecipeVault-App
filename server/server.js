import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import recipeRoutes from "./routes/recipeRoutes.js";
import kitchenRoutes from "./routes/kitchenRoutes.js";
import ingredientMatchingRoutes from "./routes/ingredientMatchingRoutes.js";
import favoriteRoutes from "./routes/favoriteRoutes.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";

dotenv.config();

const app = express();

// Connect MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/recipes", recipeRoutes);
app.use("/api/kitchen", kitchenRoutes);
app.use("/api/ingredient-matching", ingredientMatchingRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/recommendations",recommendationRoutes);

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "RecipeVault API is running 🚀",
  });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});