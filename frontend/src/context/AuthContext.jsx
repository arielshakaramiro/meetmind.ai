import { createContext, useContext, useEffect, useState } from "react";
import { api, tokenStore } from "../lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Saat mount: kalau ada token, ambil profil.
  useEffect(() =>{
    const token = tokenStore.get();
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then(setUser)
      .catch(() =>tokenStore.clear())
      .finally(() =>setLoading(false));
  }, []);

  const handleAuth = (data) =>{
    tokenStore.set(data.access_token);
    setUser(data.user);
    return data.user;
  };

  const login = async (email, password) =>{
    const data = await api.post("/auth/login", { email, password }, { auth: false });
    return handleAuth(data);
  };

  const register = async (email, full_name, password) =>{
    const data = await api.post(
      "/auth/register",
      { email, full_name, password },
      { auth: false }
    );
    return handleAuth(data);
  };

  const logout = () =>{
    tokenStore.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, isAdmin: user?.role === "admin"}}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () =>useContext(AuthContext);
