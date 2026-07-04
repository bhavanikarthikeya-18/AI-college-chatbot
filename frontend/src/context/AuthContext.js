import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("college_ai_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const login = (userData) => {
    localStorage.setItem("college_ai_user", JSON.stringify(userData));
    localStorage.setItem("college_ai_token", userData.token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("college_ai_user");
    localStorage.removeItem("college_ai_token");
    setUser(null);
  };

  const getToken = () => localStorage.getItem("college_ai_token");

  return (
    <AuthContext.Provider value={{ user, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
