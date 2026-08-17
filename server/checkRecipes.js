import mongoose from "mongoose";
import dotenv from "dotenv";
import Recipe from "./models/Recipe.js";

dotenv.config();

const checkRecipes = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const count = await Recipe.countDocuments();

    console.log("Total recipes:", count);

    await mongoose.connection.close();
  } catch (error) {
    console.error("Error:", error.message);
  }
};

checkRecipes();