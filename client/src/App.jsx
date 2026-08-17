import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import AuthProvider from "./context/AuthProvider";

import Welcome from "./pages/Welcome";
import Discover from "./pages/Discover";
import RecipeDetails from "./pages/RecipeDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Navbar from "./components/Navbar";
import Fridge from "./pages/Fridge";
import Kitchen from "./pages/kitchen";
import Favorites from "./pages/Favorites";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>

        <Navbar />

        <Routes>

          {/* Public Routes */}

          <Route
            path="/"
            element={<Welcome />}
          />

          <Route
            path="/discover"
            element={<Discover />}
          />

          <Route
            path="/recipes/:id"
            element={<RecipeDetails />}
          />

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/fridge"
            element={<Fridge />}
          />

          {/* Protected Routes */}

          <Route element={<ProtectedRoute />}>

            <Route
              path="/kitchen"
              element={<Kitchen />}
            />

            <Route
              path="/favorites"
              element={<Favorites />}
            />

          </Route>

        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;