import { useState } from "react";
import AuthContext from "./authContext";
import API from "../services/api";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(
      "recipevault_user"
    );

    if (!savedUser) {
      return null;
    }

    try {
      return JSON.parse(savedUser);
    } catch {
      localStorage.removeItem("recipevault_user");
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("recipevault_token");
  });

  // -------------------------------
  // LOGIN
  // -------------------------------

  const login = async (email, password) => {
    const response = await API.post("/auth/login", {
      email,
      password,
    });

    const {
      token: newToken,
      user: loggedInUser,
    } = response.data;

    localStorage.setItem(
      "recipevault_token",
      newToken
    );

    localStorage.setItem(
      "recipevault_user",
      JSON.stringify(loggedInUser)
    );

    setToken(newToken);
    setUser(loggedInUser);

    return loggedInUser;
  };

  // -------------------------------
  // REGISTER
  // -------------------------------

  const register = async (
    name,
    email,
    password
  ) => {
    const response = await API.post(
      "/auth/register",
      {
        name,
        email,
        password,
      }
    );

    const {
      token: newToken,
      user: registeredUser,
    } = response.data;

    localStorage.setItem(
      "recipevault_token",
      newToken
    );

    localStorage.setItem(
      "recipevault_user",
      JSON.stringify(registeredUser)
    );

    setToken(newToken);
    setUser(registeredUser);

    return registeredUser;
  };

  // -------------------------------
  // LOGOUT
  // -------------------------------

  const logout = () => {
    localStorage.removeItem(
      "recipevault_token"
    );

    localStorage.removeItem(
      "recipevault_user"
    );

    setToken(null);
    setUser(null);
  };

  // -------------------------------
  // UPDATE USER
  // -------------------------------

  const updateUser = (updatedUser) => {
    setUser(updatedUser);

    localStorage.setItem(
      "recipevault_user",
      JSON.stringify(updatedUser)
    );
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(
          token && user
        ),
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;