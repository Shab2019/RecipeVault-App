import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from || "/";

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

    if (!email || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      await login(email, password);

      navigate(from, {
        replace: true,
      });
    } catch (error) {
      console.error("Login failed:", error);

      setError(
        error.response?.data?.message ||
          "Unable to log in. Please check your details."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f7f3]">
      {/* Header */}
      <header className="border-b border-black/10">
        <div className="mx-auto max-w-7xl px-6 py-5 lg:px-10">
          <Link
            to="/"
            className="text-2xl font-semibold tracking-tight"
          >
            RecipeVault
          </Link>
        </div>
      </header>

      {/* Login */}
      <main className="flex min-h-[calc(100vh-81px)] items-center justify-center px-6 py-16">
        <div className="w-full max-w-md">

          {/* Heading */}
          <div className="text-center">
            <p className="text-sm uppercase tracking-[0.25em] text-gray-400">
              Welcome back
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight">
              Log in to RecipeVault
            </h1>

            <p className="mt-4 text-sm leading-6 text-gray-500">
              Save recipes, build collections and get
              personalized recommendations.
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-10 rounded-3xl bg-white p-7 shadow-sm"
          >
            {/* Error */}
            {error && (
              <div className="mb-5 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Email */}
            <label className="block">
              <span className="text-sm font-medium">
                Email
              </span>

              <input
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3.5 text-sm outline-none transition focus:border-black"
              />
            </label>

            {/* Password */}
            <label className="mt-5 block">
              <span className="text-sm font-medium">
                Password
              </span>

              <input
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                className="mt-2 w-full rounded-2xl border border-black/10 bg-[#f8f7f3] px-4 py-3.5 text-sm outline-none transition focus:border-black"
              />
            </label>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-full bg-black px-6 py-3.5 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          {/* Register */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Don't have an account?{" "}

            <Link
              to="/register"
              className="font-medium text-black underline underline-offset-4"
            >
              Create one
            </Link>
          </p>

          {/* Continue browsing */}
          <div className="mt-6 text-center">
            <Link
              to="/discover"
              className="text-sm text-gray-500 hover:text-black"
            >
              ← Continue browsing
            </Link>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Login;