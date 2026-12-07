"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  loadDirectory,
  loadSession,
  login as loginAccount,
  persistSession,
  signup as signupAccount,
  type Directory,
  type SessionAccount,
  type SignupInput,
} from "./orgs";

interface AuthContextValue {
  ready: boolean;
  account: SessionAccount | null;
  login: (orgCode: string, email: string, password: string) => string | null;
  signup: (input: SignupInput) => string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [directory, setDirectory] = useState<Directory>({ orgs: [], accounts: [] });
  const [account, setAccount] = useState<SessionAccount | null>(null);

  useEffect(() => {
    const dir = loadDirectory();
    setDirectory(dir);
    setAccount(loadSession(dir));
    setReady(true);
  }, []);

  const login = useCallback(
    (orgCode: string, email: string, password: string) => {
      const result = loginAccount(directory, orgCode, email, password);
      if ("error" in result) return result.error;
      setAccount(result.account);
      return null;
    },
    [directory],
  );

  const signup = useCallback(
    (input: SignupInput) => {
      const result = signupAccount(directory, input);
      if ("error" in result) return result.error;
      setDirectory(result.directory);
      setAccount(result.account);
      return null;
    },
    [directory],
  );

  const logout = useCallback(() => {
    persistSession(null);
    setAccount(null);
  }, []);

  const value = useMemo(() => ({ ready, account, login, signup, logout }), [ready, account, login, signup, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export function useAnalyst() {
  const { account } = useAuth();
  const name = account?.name ?? "Analyst";
  const parts = name.split(" ").filter(Boolean);
  const initials = parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
  return {
    name,
    firstName: parts[0] ?? "Analyst",
    role: account?.role ?? "Security Analyst",
    initials: initials || "AN",
    email: account?.email ?? "",
    orgName: account?.orgName ?? "",
    orgCode: account?.orgCode ?? "",
  };
}
