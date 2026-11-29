"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, getToken, setToken } from "@/lib/api";
import type { User } from "@/types";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, fullName: string) => Promise<User>;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api<User>("/auth/me")
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const finish = (r: { access_token: string; user: User }) => {
    setToken(r.access_token);
    setUser(r.user);
    return r.user;
  };

  const login = useCallback(
    async (email: string, password: string) =>
      finish(await api("/auth/login", { method: "POST", body: { email, password }, auth: false })),
    [],
  );
  const register = useCallback(
    async (email: string, password: string, full_name: string) =>
      finish(
        await api("/auth/register", {
          method: "POST",
          body: { email, password, full_name },
          auth: false,
        }),
      ),
    [],
  );
  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth outside AuthProvider");
  return c;
}
