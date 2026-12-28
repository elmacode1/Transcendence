import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { MouseEvent, ReactNode } from "react";
import { hasControlChars, normalizePathname } from "../utils/security.ts";

export type AppRoute =
  | { name: "home" }
  | { name: "create-recipe" }
  | { name: "recipe-detail"; recipeId: string }
  | { name: "edit-recipe"; recipeId: string }
  | { name: "login" }
  | { name: "register" }
  | { name: "profile" }
  | { name: "privacy" }
  | { name: "terms" }
  | { name: "not-found" };

export interface NavigateOptions {
  replace?: boolean;
}

export interface RouterContextValue {
  pathname: string;
  search: string;
  hash: string;
  fullPath: string;
  searchParams: URLSearchParams;
  route: AppRoute;
  navigate: (to: string, options?: NavigateOptions) => void;
  handleLinkClick: (
    event: MouseEvent<HTMLAnchorElement>,
    to: string,
    options?: NavigateOptions,
  ) => void;
}

interface RouterLocation {
  pathname: string;
  search: string;
  hash: string;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readBrowserLocation(): RouterLocation {
  return {
    pathname: normalizePathname(window.location.pathname),
    search: window.location.search,
    hash: window.location.hash,
  };
}

function decodeRouteParam(rawSegment: string): string | null {
  try {
    const rawDecoded = decodeURIComponent(rawSegment);
    if (
      !rawDecoded ||
      rawDecoded !== rawDecoded.trim() ||
      rawDecoded === "." ||
      rawDecoded === ".." ||
      rawDecoded.includes("/") ||
      rawDecoded.includes("\\") ||
      hasControlChars(rawDecoded)
    ) {
      return null;
    }
    return rawDecoded;
  } catch {
    return null;
  }
}

export function matchRoute(pathname: string): AppRoute {
  const normalized = normalizePathname(pathname);

  switch (normalized) {
    case "/":
      return { name: "home" };
    case "/recipes/new":
      return { name: "create-recipe" };
    case "/login":
      return { name: "login" };
    case "/register":
      return { name: "register" };
    case "/profile":
      return { name: "profile" };
    case "/privacy":
      return { name: "privacy" };
    case "/terms":
      return { name: "terms" };
    default:
      break;
  }

  const segments = normalized.slice(1).split("/");
  if (segments[0] === "recipes" && (segments.length === 2 || segments.length === 3)) {
    const rawId = segments[1];
    if (!rawId) {
      return { name: "not-found" };
    }

    const recipeId = decodeRouteParam(rawId);
    if (!recipeId || recipeId === "new") {
      return { name: "not-found" };
    }

    if (segments.length === 2) {
      return { name: "recipe-detail", recipeId };
    }

    if (segments.length === 3 && segments[2] === "edit") {
      return { name: "edit-recipe", recipeId };
    }
  }

  return { name: "not-found" };
}

function isModifiedLinkEvent(event: MouseEvent<HTMLAnchorElement>): boolean {
  const target = event.currentTarget.getAttribute("target");
  return (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.altKey ||
    event.ctrlKey ||
    event.shiftKey ||
    (target !== null && target !== "" && target !== "_self")
  );
}

interface RouterProviderProps {
  children: ReactNode;
}

export function RouterProvider({ children }: RouterProviderProps) {
  const [location, setLocation] = useState<RouterLocation>(() => readBrowserLocation());

  useEffect(() => {
    function handlePopState() {
      setLocation(readBrowserLocation());
    }

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  const navigate = useCallback((to: string, options?: NavigateOptions) => {
    let parsed: URL;
    try {
      parsed = new URL(to, window.location.origin);
    } catch {
      return;
    }

    if (
      parsed.origin !== window.location.origin ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//")
    ) {
      return;
    }

    const nextPathname = normalizePathname(parsed.pathname);
    if (!nextPathname.startsWith("/") || nextPathname.startsWith("//")) {
      return;
    }
    const nextSearch = parsed.search;
    const nextHash = parsed.hash;
    const nextUrl = `${nextPathname}${nextSearch}${nextHash}`;
    const currentUrl = `${normalizePathname(window.location.pathname)}${window.location.search}${window.location.hash}`;

    if (nextUrl === currentUrl) {
      if (!options?.replace && !nextHash) {
        window.scrollTo(0, 0);
      }
      return;
    }

    if (options?.replace) {
      window.history.replaceState(null, "", nextUrl);
    } else {
      window.history.pushState(null, "", nextUrl);
    }

    setLocation({
      pathname: nextPathname,
      search: nextSearch,
      hash: nextHash,
    });

    if (!options?.replace && !nextHash) {
      window.scrollTo(0, 0);
    }
  }, []);

  const handleLinkClick = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, to: string, options?: NavigateOptions) => {
      if (isModifiedLinkEvent(event)) {
        return;
      }
      event.preventDefault();
      navigate(to, options);
    },
    [navigate],
  );

  const searchParams = useMemo(() => new URLSearchParams(location.search), [location.search]);
  const route = useMemo(() => matchRoute(location.pathname), [location.pathname]);
  const fullPath = `${location.pathname}${location.search}`;

  const value = useMemo<RouterContextValue>(
    () => ({
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      fullPath,
      searchParams,
      route,
      navigate,
      handleLinkClick,
    }),
    [
      location.pathname,
      location.search,
      location.hash,
      fullPath,
      searchParams,
      route,
      navigate,
      handleLinkClick,
    ],
  );

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>;
}

export function useRouter(): RouterContextValue {
  const context = useContext(RouterContext);
  if (!context) {
    throw new Error("useRouter must be used within a RouterProvider");
  }
  return context;
}
