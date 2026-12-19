import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/client";
import {
  clearPrivateApiCaches,
  privateUserKey,
  setPrivateApiCacheUser,
} from "../utils/privateApiCache";

const AuthContext = createContext(null);

function readToken(token) {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    );

    if (payload.exp && payload.exp * 1000 <= Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() =>
    readToken(localStorage.getItem("token"))
  );

  useEffect(() => {
    const payload = readToken(localStorage.getItem("token"));

    if (payload) {
      setPrivateApiCacheUser(privateUserKey(payload));
    } else {
      clearPrivateApiCaches();
    }
  }, []);

  async function login(email, password) {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    const token = response.data.token;
    const payload = readToken(token);

    if (!payload) {
      throw new Error("Invalid token");
    }

    localStorage.setItem("token", token);
    setPrivateApiCacheUser(privateUserKey(payload));
    setUser(payload);
    return payload;
  }

  function logout() {
    localStorage.removeItem("token");
    clearPrivateApiCaches();
    setUser(null);
  }

  useEffect(() => {
    const timer = setInterval(() => {
      if (user && !readToken(localStorage.getItem("token"))) {
        logout();
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [user]);

  return (
    <AuthContext.Provider
      value={{ user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}