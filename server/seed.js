import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Recipe from "./models/Recipe.js";
import recipes from "./data/recipes.json" with { type: "json" };

dotenv.config();

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB connected");

    // Remove old recipes
    await Recipe.deleteMany({});

    console.log("Old recipes removed");

    // Insert 520 recipes
    const insertedRecipes = await Recipe.insertMany(recipes);

    console.log(
      `${insertedRecipes.length} recipes inserted successfully`
    );

    // Create demo user
    const existingUser = await User.findOne({
      email: "demo@recipevault.com",
    });

    if (!existingUser) {
      const hashedPassword = await bcrypt.hash(
        "password123",
        10
      );

      const user = await User.create({
        name: "Demo User",
        email: "demo@recipevault.com",
        password: hashedPassword,
      });

      // Give demo user a few favorites
      user.favorites = insertedRecipes
        .slice(0, 4)
        .map((recipe) => recipe._id);

      await user.save();

      console.log("Demo user created");
    } else {
      console.log("Demo user already exists");
    }

    console.log("Database seeding completed successfully!");

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:");
    console.error(error);

    process.exit(1);
  }
};

seedDatabase();