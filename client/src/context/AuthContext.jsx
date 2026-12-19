

import api from "../services/api";
import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("releaseguard_token")
  );
  const [loading, setLoading] = useState(true);

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const { token: newToken, user: loggedInUser } = response.data.data;

    localStorage.setItem("releaseguard_token", newToken);
    setToken(newToken);
    setUser(loggedInUser);

    return loggedInUser;
  };

  const register = async (name, email, password) => {
    const response = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    const { token: newToken, user: registeredUser } = response.data.data;

    localStorage.setItem("releaseguard_token", newToken);
    setToken(newToken);
    setUser(registeredUser);

    return registeredUser;
  };

  const logout = () => {
    localStorage.removeItem("releaseguard_token");
    setToken(null);
    setUser(null);
  };

  const fetchCurrentUser = async () => {
    try {
      if (!token) {
        setUser(null);
        return;
      }

      const response = await api.get("/auth/me");
      setUser(response.data.data.user);
    } catch (error) {
      logout();
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
  fetchCurrentUser();
}, []);


  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        fetchCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
