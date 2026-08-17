import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm transition ${
      isActive
        ? "text-black font-medium"
        : "text-gray-500 hover:text-black"
    }`;

  return (
    <header className="border-b border-black/10 bg-[#f8f7f3]">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">

        {/* Logo */}
        <Link
          to="/"
          className="text-2xl font-semibold tracking-tight text-black"
        >
          RecipeVault
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-8 md:flex">

          <NavLink
            to="/"
            className={navLinkClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/discover"
            className={navLinkClass}
          >
            Discover
          </NavLink>

          {/* Logged-in navigation */}
          {user && (
            <>
              <NavLink
                to="/kitchen"
                className={navLinkClass}
              >
                Kitchen
              </NavLink>

              <NavLink
                to="/favorites"
                className={navLinkClass}
              >
                Favorites
              </NavLink>
            </>
          )}

        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">

          {user ? (
            <>
              {/* User name */}
              <span className="hidden text-sm text-gray-500 lg:block">
                Hi, {user.name || user.username || user.email}
              </span>

              {/* Logout */}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-black hover:text-white"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              {/* Login */}
              <Link
                to="/login"
                className="rounded-full border border-black/15 bg-white px-5 py-2.5 text-sm font-medium text-black transition hover:bg-black hover:text-white"
              >
                Log in
              </Link>

              {/* Register */}
              <Link
                to="/register"
                className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition hover:bg-black/80"
              >
                Get started
              </Link>
            </>
          )}

        </div>
      </div>

      {/* Mobile navigation */}
      <div className="border-t border-black/5 px-6 py-3 md:hidden">
        <nav className="flex items-center gap-5 overflow-x-auto">

          <NavLink
            to="/"
            className={navLinkClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/discover"
            className={navLinkClass}
          >
            Discover
          </NavLink>

          {user && (
            <>
              <NavLink
                to="/kitchen"
                className={navLinkClass}
              >
                Kitchen
              </NavLink>

              <NavLink
                to="/favorites"
                className={navLinkClass}
              >
                Favorites
              </NavLink>
            </>
          )}

        </nav>
      </div>
    </header>
  );
};

export default Navbar;