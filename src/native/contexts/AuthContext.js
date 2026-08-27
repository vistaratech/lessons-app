import React, { createContext, useContext, useState, useEffect } from "react";
import { storage } from "../lib/storage";
import { loginTeacher, registerTeacher, getDemoTeacher } from "../../lib/auth";

const AuthContext = createContext();
const AUTH_KEY = "native_auth_user_v1";

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get(AUTH_KEY);
        if (res && res.value) {
          setCurrentUser(JSON.parse(res.value));
        }
      } catch (e) {
        console.warn("Auth storage load error:", e);
      } finally {
        setLoadingAuth(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    const user = await loginTeacher({ email, password });
    setCurrentUser(user);
    await storage.set(AUTH_KEY, JSON.stringify(user));
    return user;
  };

  const register = async ({ name, email, password, school }) => {
    const user = await registerTeacher({ name, email, password, school });
    setCurrentUser(user);
    await storage.set(AUTH_KEY, JSON.stringify(user));
    return user;
  };

  const loginDemo = async () => {
    const user = getDemoTeacher();
    setCurrentUser(user);
    await storage.set(AUTH_KEY, JSON.stringify(user));
    return user;
  };

  const logout = async () => {
    setCurrentUser(null);
    try {
      await storage.set(AUTH_KEY, "");
      await storage.remove(AUTH_KEY);
    } catch (e) {
      console.warn("Logout error:", e);
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, loadingAuth, login, register, loginDemo, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  return context || {};
}
