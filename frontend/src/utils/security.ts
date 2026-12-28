const EXTERNAL_SCHEME_PATTERN = /^[a-zA-Z][a-zA-Z\d+.-]*:/;
const AUTH_LOOP_PATHS = new Set(["/login", "/register"]);
const INTERNAL_ORIGIN = "https://feedme.internal";

export function hasControlChars(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
}

export function normalizePathname(pathname: string): string {
  const trimmed = pathname.trim();
  if (!trimmed) return "/";
  return trimmed.replace(/\/+$/, "") || "/";
}

export function sanitizeInternalRedirect(next: string | null): string {
  if (next === null) return "/";

  const raw = next.trim();
  if (
    !raw ||
    hasControlChars(raw) ||
    raw.includes("\\") ||
    EXTERNAL_SCHEME_PATTERN.test(raw) ||
    raw.startsWith("//") ||
    !raw.startsWith("/")
  ) {
    return "/";
  }

  try {
    const parsed = new URL(raw, INTERNAL_ORIGIN);
    if (parsed.origin !== INTERNAL_ORIGIN) {
      return "/";
    }
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) {
      return "/";
    }

    const normalizedPath = normalizePathname(parsed.pathname);
    if (AUTH_LOOP_PATHS.has(normalizedPath.toLowerCase())) {
      return "/";
    }

    return `${normalizedPath}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

export function buildLoginRedirectPath(nextPath: string): string {
  const safeNext = sanitizeInternalRedirect(nextPath);
  if (safeNext === "/") {
    return "/login";
  }
  const params = new URLSearchParams({ next: safeNext });
  return `/login?${params.toString()}`;
}
