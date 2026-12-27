import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { authUserSchema } from "../schemas/authSchemas.ts";
import type {
  AuthUser,
  LoginPayload,
  ProfileUpdatePayload,
  RegisterPayload,
} from "../types/auth.ts";

const AUTH_STORAGE_KEY = "feedme.auth.user";
const MOCK_AUTH_DELAY_MS = 450;

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<AuthUser>;
  register: (payload: RegisterPayload) => Promise<AuthUser>;
  loginWith42: () => Promise<AuthUser>;
  updateProfile: (updates: ProfileUpdatePayload) => AuthUser | null;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function readStoredUser(): AuthUser | null {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    const validated = authUserSchema.safeParse(parsed);
    if (!validated.success) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return validated.data;
  } catch {
    return null;
  }
}

function writeStoredUser(user: AuthUser | null): void {
  try {
    if (user === null) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } else {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    }
  } catch {
    // Guard QuotaExceededError or private-browsing storage restrictions gracefully.
    if (user !== null && user.avatarUrl?.startsWith("data:")) {
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ ...user, avatarUrl: null }));
      } catch {
        // Keep in-memory state working even when localStorage is unavailable.
      }
    }
  }
}

function formatDisplayName(rawHandle: string): string {
  const parts = rawHandle
    .split(/[._-]+/)
    .map((segment) => segment.trim())
    .filter((segment) => segment.length > 0);
  if (parts.length === 0) return "Home Cook";
  return parts
    .map((segment) => {
      const first = segment.charAt(0).toUpperCase();
      return `${first}${segment.slice(1)}`;
    })
    .join(" ");
}

function normalizeUsername(rawHandle: string): string {
  const cleaned = rawHandle
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .replace(/_+/g, "_");
  const trimmed = cleaned.replace(/^_+|_+$/g, "");
  if (trimmed.length >= 3) return trimmed.slice(0, 20);
  return `${trimmed || "cook"}_chef`;
}

function createUserId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}`;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());

  const login = useCallback(async (payload: LoginPayload): Promise<AuthUser> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    // TODO: replace with real /api/auth/login call
    await delay(MOCK_AUTH_DELAY_MS);

    if (!normalizedEmail || !payload.password) {
      throw new Error("INVALID_CREDENTIALS");
    }

    const emailPrefix = normalizedEmail.split("@")[0] ?? "cook";
    const nextUser: AuthUser = {
      id: createUserId("usr"),
      username: normalizeUsername(emailPrefix),
      email: normalizedEmail,
      displayName: formatDisplayName(emailPrefix),
      avatarUrl: null,
      isOnline: true,
    };

    writeStoredUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<AuthUser> => {
    const normalizedUsername = payload.username.trim();
    const normalizedEmail = payload.email.trim().toLowerCase();
    // TODO: replace with real /api/auth/register call
    await delay(MOCK_AUTH_DELAY_MS);

    if (!normalizedUsername || !normalizedEmail || !payload.password) {
      throw new Error("REGISTRATION_FAILED");
    }

    const nextUser: AuthUser = {
      id: createUserId("usr"),
      username: normalizedUsername,
      email: normalizedEmail,
      displayName: formatDisplayName(normalizedUsername),
      avatarUrl: null,
      isOnline: true,
    };

    writeStoredUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const loginWith42 = useCallback(async (): Promise<AuthUser> => {
    // TODO: replace with real /api/auth/42 call
    await delay(MOCK_AUTH_DELAY_MS);

    const nextUser: AuthUser = {
      id: "ft42_campus_cook",
      username: "chef42",
      email: "chef42@student.42.fr",
      displayName: "Campus Cook 42",
      avatarUrl: null,
      isOnline: true,
    };

    writeStoredUser(nextUser);
    setUser(nextUser);
    return nextUser;
  }, []);

  const updateProfile = useCallback(
    (updates: ProfileUpdatePayload): AuthUser | null => {
      // TODO: replace with real /api/users/me call
      if (!user) return null;

      const trimmedDisplayName = updates.displayName.trim();
      const trimmedBio = updates.bio.trim();
      const nextUser: AuthUser = {
        ...user,
        displayName: trimmedDisplayName.length > 0 ? trimmedDisplayName : user.displayName,
        bio: trimmedBio.length > 0 ? trimmedBio : undefined,
        avatarUrl: updates.avatarUrl,
      };

      writeStoredUser(nextUser);
      setUser(nextUser);
      return nextUser;
    },
    [user],
  );

  const logout = useCallback(async (): Promise<void> => {
    // TODO: replace with real /api/auth/logout call
    writeStoredUser(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      login,
      register,
      loginWith42,
      updateProfile,
      logout,
    }),
    [user, login, register, loginWith42, updateProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
