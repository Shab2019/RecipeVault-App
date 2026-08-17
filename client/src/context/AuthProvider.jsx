import { useMemo, useState } from "react";
import AuthContext from "./authContext";
import api from "../services/api";

const getInitialUser = () => {
  try {
    const token = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (!token || !storedUser) {
      return null;
    }

    const parsedUser = JSON.parse(storedUser);

    // In case your backend stored user inside an array
    if (Array.isArray(parsedUser)) {
      return parsedUser[0] || null;
    }

    return parsedUser;
  } catch (error) {
    console.error("Could not restore authentication:", error);

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    return null;
  }
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(getInitialUser);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const data = response.data;

    console.log("LOGIN RESPONSE:", data);

    const token =
      data.token ||
      data.data?.token ||
      data.accessToken;

    const loggedInUser =
      data.user ||
      data.data?.user ||
      data.data;

    if (!token) {
      throw new Error("No authentication token received.");
    }

    // Save token
    localStorage.setItem("token", token);

    // Save user
    if (loggedInUser) {
      localStorage.setItem(
        "user",
        JSON.stringify(loggedInUser)
      );
    }

    // Update React state immediately
    setUser(loggedInUser || null);

    return data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  };

  const value = useMemo(
    () => ({
      user,
      setUser,
      login,
      logout,
      isAuthenticated: Boolean(user),
    }),
    [user]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;