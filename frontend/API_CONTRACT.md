# FeedMe Frontend → Backend API Contract

This document defines the HTTP contract expected by the FeedMe frontend (`frontend/src/api/client.ts` and the React contexts). All frontend mock flows remain active until these endpoints are live and wired.

---

## 1. Base URL & Conventions

- **Base path:** `/api` — proxied by Caddy (`infra/caddy/routes.caddy`: `handle /api/* { reverse_proxy backend:3000 }`). Real-time events run on `/socket.io/*`.
- **Auth transport:** HTTP-only session/JWT cookie. Every frontend request is sent via `frontend/src/api/client.ts` with `credentials: "include"`.
  - Recommended cookie flags: `HttpOnly; SameSite=Lax; Path=/` (plus `Secure` when served over HTTPS through Caddy).
- **Content types:**
  - JSON endpoints accept and return `application/json`.
  - File upload endpoints accept `multipart/form-data` (sent with `apiUpload` without a manual `Content-Type` header so the browser attaches the boundary).
- **Standard error response shape** (parsed into `ApiError` by `client.ts`):

```json
{
  "error": "Human-readable error summary",
  "code": "OPTIONAL_MACHINE_CODE",
  "fieldErrors": {
    "email": "Email is already registered"
  }
}
```

| Status | Meaning      | Typical Usage                                                                                     |
| ------ | ------------ | ------------------------------------------------------------------------------------------------- |
| `200`  | OK           | Successful `GET`, `PATCH`, `POST` action returning data                                           |
| `201`  | Created      | Successful resource creation (`register`, `createRecipe`, `addComment`, `sendRequest`)            |
| `204`  | No Content   | Successful deletion / logout / decline / cancel with empty body                                   |
| `400`  | Bad Request  | Validation failure (return `fieldErrors` keyed by form field name) or invalid file                |
| `401`  | Unauthorized | Missing, expired, or invalid session cookie / bad login credentials                               |
| `403`  | Forbidden    | Authenticated user does not own the target resource (e.g. editing/deleting another user's recipe) |
| `404`  | Not Found    | Target recipe, user, or friend request does not exist                                             |
| `409`  | Conflict     | Duplicate `email`/`username`, or duplicate/conflicting friend request                             |

---

## 2. Health (Live)

### `GET /api/health`

Already implemented and validated with `healthResponseSchema` (`shared/src/health.ts`) by `ApiHealthBadge.tsx`.

**Response `200`:**

```json
{
  "status": "ok",
  "database": "up"
}
```

---

## 3. Auth & Current User

Matches `AuthContext.tsx`, `types/auth.ts`, `schemas/authSchemas.ts`, and `schemas/profileSchemas.ts`.

### `GET /api/auth/me`

Restores the active session on app load.

- **Auth:** Required
- **Response `200`:** `AuthUser`
- **Errors:** `401` if no valid session cookie is present.

### `POST /api/auth/register`

Creates an account, sets the HTTP-only session cookie, and returns the new user.

- **Auth:** Public
- **Request JSON (`RegisterPayload`):**
  ```json
  {
    "username": "nadia_cook",
    "email": "nadia@example.com",
    "password": "Password123"
  }
  ```
- **Response `201`:** `AuthUser`
- **Errors:** `400` (validation `fieldErrors`: `username`, `email`, `password`), `409` (email or username already taken; include `fieldErrors`).

### `POST /api/auth/login`

Verifies email/password, sets the HTTP-only session cookie, and returns the user.

- **Auth:** Public
- **Request JSON (`LoginPayload`):**
  ```json
  {
    "email": "nadia@example.com",
    "password": "Password123"
  }
  ```
- **Response `200`:** `AuthUser`
- **Errors:** `400` (validation), `401` (`code: "INVALID_CREDENTIALS"`).

### `GET /api/auth/42`

Starts the 42 OAuth redirect flow.

- **Auth:** Public (full-page browser navigation, not `fetch`)
- **Behavior:**
  1. Redirects (`302`) browser to 42 OAuth authorize URL using `FORTYTWO_CLIENT_ID` / `PUBLIC_URL`.
  2. Callback endpoint (e.g. `GET /api/auth/42/callback`) exchanges the code, creates or finds the user, sets the HTTP-only session cookie, and redirects (`302`) back to `${PUBLIC_URL}/` (or `${PUBLIC_URL}/?authError=...` on failure).
  3. Frontend hydrates session state via `GET /api/auth/me`.

### `POST /api/auth/logout`

Invalidates the current session and clears the auth cookie.

- **Auth:** Required (or idempotent if already logged out)
- **Response:** `204 No Content`

### `PATCH /api/users/me`

Updates the signed-in user's profile (`displayName`, `bio`, and avatar upload or removal).

- **Auth:** Required (`401`)
- **Request:**
  - **JSON option:** `{ "displayName": "Nadia B.", "bio": "Slow-simmered classics.", "avatarUrl": "/uploads/avatars/..." | null }` (`avatarUrl: null` removes the avatar).
  - **Multipart option (`apiUpload` with `PATCH`):** `displayName`, `bio`, optional `avatar` file (`image/jpeg | image/png | image/webp`, max 2 MB), and optional `removeAvatar: "true"`.
- **Response `200`:** Updated `AuthUser`
- **Errors:** `400` (validation `fieldErrors`: `displayName`, `bio`, `avatar`), `401`.

---

## 4. Recipes, Likes & Comments

Matches `RecipesContext.tsx`, `data/mockRecipes.ts`, `schemas/recipeSchemas.ts`, and `RecipeDetailPage.tsx`.

### `GET /api/recipes`

Lists recipes with optional server-side filtering.

- **Auth:** Optional (when signed in, `likedRecipeIds` reflects the current user's likes; otherwise `[]`)
- **Query Params:**
  - `search` _(optional string)_ — case-insensitive match on title, description, ingredients, or author name
  - `cuisine` _(optional `Cuisine`)_ — one of `moroccan | italian | japanese | french | mexican | mediterranean`
- **Response `200`:**
  ```json
  {
    "recipes": [/* Recipe[] */],
    "likedRecipeIds": ["rcp_123"]
  }
  ```

### `GET /api/recipes/:id`

Fetches a single recipe with its comments.

- **Auth:** Optional
- **Response `200`:** `Recipe`
- **Errors:** `404` if recipe does not exist.

### `POST /api/recipes`

Creates a new recipe owned by the authenticated user. `authorId` and `authorName` must be derived server-side from the session user.

- **Auth:** Required (`401`)
- **Photo Upload Options (please confirm one during backend implementation):**
  - **Option A — Direct `multipart/form-data`:** Send `POST /api/recipes` via `apiUpload` with text fields (`title`, `description`, `cuisine`, `difficulty`, `prepMinutes`, `cookMinutes`, `servings`), JSON-encoded or repeated `ingredients` and `steps`, and optional `photo` file.
  - **Option B — Separate Upload Endpoint (`POST /api/uploads`):** Frontend uploads the file via `apiUpload("/uploads", formData)` → returns `201 { "url": "/uploads/..." }` (or `/api/uploads/...`), then submits `POST /api/recipes` as JSON with `imageUrl`.
    - _Caddy note:_ `/api/*` is already proxied to `backend:3000` in `infra/caddy/routes.caddy`. If uploaded assets are served at `/uploads/*` rather than `/api/uploads/*`, add a `handle /uploads/* { reverse_proxy backend:3000 }` block in `routes.caddy`.
- **Request JSON (when using JSON / Option B):** `RecipeWritePayload`
- **Response `201`:** Created `Recipe` (`likesCount: 0`, `initialComments: []`)
- **Errors:** `400` (validation `fieldErrors`), `401`.

### `PATCH /api/recipes/:id`

Updates an existing recipe.

- **Auth:** Required (`401`)
- **Authorization:** **Owner-only** — must return `403` if `recipe.authorId !== currentUser.id`.
- **Request:** Same fields as `POST /api/recipes` (`RecipeWritePayload`, or `multipart/form-data` if using Option A).
- **Response `200`:** Updated `Recipe`
- **Errors:** `400`, `401`, `403`, `404`.

### `DELETE /api/recipes/:id`

Deletes an existing recipe (and cascades its likes/comments).

- **Auth:** Required (`401`)
- **Authorization:** **Owner-only** — must return `403` if `recipe.authorId !== currentUser.id`.
- **Response:** `204 No Content`
- **Errors:** `401`, `403`, `404`.

### `POST /api/recipes/:id/like` & `DELETE /api/recipes/:id/like`

Likes or unlikes a recipe for the signed-in user (idempotent).

- **Auth:** Required (`401`)
- **Response `200`:**
  ```json
  {
    "recipeId": "rcp_123",
    "liked": true,
    "likesCount": 43
  }
  ```
- **Alternative:** If backend prefers a single toggle endpoint (`POST /api/recipes/:id/like` toggling state), keep the exact same `200` response body so the frontend updates `liked` and `likesCount` deterministically.
- **Errors:** `401`, `404`.

### `POST /api/recipes/:id/comments`

Adds a comment to a recipe. Author identity (`authorName`) should come from the authenticated user on the server.

- **Auth:** Required (`401`)
- **Request JSON:**
  ```json
  {
    "body": "Adding orange blossom honey at the end was amazing."
  }
  ```
- **Response `201`:** `RecipeComment` (`createdAt` as ISO-8601 UTC timestamp, e.g. `"2026-04-12T18:30:00.000Z"`).
- **Errors:** `400` (empty or over-length `body`), `401`, `404`.

---

## 5. Friends & Community Directory

Matches `FriendsContext.tsx` and `types/friends.ts`.

### `GET /api/users?search=...`

Discovers cooks in the community (excluding the signed-in user).

- **Auth:** Required (`401`)
- **Query Params:**
  - `search` _(optional string)_ — case-insensitive substring match against `username` or `displayName` (strip leading `@` if present).
- **Response `200`:**
  ```json
  {
    "users": [/* CommunityUser[] */]
  }
  ```
  Each entry includes live `isOnline: boolean`.

### `GET /api/friends`

Returns the signed-in user's accepted friends plus pending incoming and outgoing requests.

- **Auth:** Required (`401`)
- **Response `200`:**
  ```json
  {
    "friends": [/* CommunityUser[] */],
    "incomingRequests": [/* CommunityUser[] */],
    "outgoingRequests": [/* CommunityUser[] */]
  }
  ```

### `POST /api/friends/requests`

Sends a friend request to another user.

- **Auth:** Required (`401`)
- **Request JSON:**
  ```json
  {
    "targetUserId": "usr_456"
  }
  ```
- **Response `201`:**
  ```json
  {
    "user": {/* CommunityUser */},
    "status": "pending_outgoing"
  }
  ```
- **Errors:** `400` (cannot add self), `401`, `404` (user not found), `409` (already friends or request already pending in either direction).

### `POST /api/friends/requests/:userId/accept`

Accepts a pending incoming friend request from `:userId`.

- **Auth:** Required (`401`)
- **Response `200`:**
  ```json
  {
    "user": {/* CommunityUser */},
    "status": "accepted"
  }
  ```
- **Errors:** `401`, `404` (no pending incoming request from `:userId`).

### `POST /api/friends/requests/:userId/decline`

Declines a pending incoming friend request from `:userId`.

- **Auth:** Required (`401`)
- **Response:** `204 No Content`
- **Errors:** `401`, `404`.

### `DELETE /api/friends/requests/:userId`

Cancels a pending outgoing friend request previously sent to `:userId`.

- **Auth:** Required (`401`)
- **Response:** `204 No Content`
- **Errors:** `401`, `404`.

### `DELETE /api/friends/:userId`

Removes `:userId` from the current user's friends list (bidirectional).

- **Auth:** Required (`401`)
- **Response:** `204 No Content`
- **Errors:** `401`, `404`.

---

## 6. Exact TypeScript / JSON Shapes

```ts
export type Cuisine = "moroccan" | "italian" | "japanese" | "french" | "mexican" | "mediterranean";

export type Difficulty = "easy" | "medium" | "hard";

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  displayName: string;
  bio?: string;
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface CommunityUser {
  id: string;
  username: string;
  displayName: string;
  bio: string; // "" when not set
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface RecipeComment {
  id: string;
  authorName: string;
  body: string;
  createdAt: string; // ISO-8601 timestamp from backend
}

export interface Recipe {
  id: string;
  authorId: string;
  title: string;
  description: string;
  imageUrl: string;
  cuisine: Cuisine;
  difficulty: Difficulty;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  authorName: string;
  likesCount: number;
  ingredients: readonly string[];
  steps: readonly string[];
  initialComments: readonly RecipeComment[];
}

export interface RecipeWritePayload {
  title: string;
  description: string;
  imageUrl?: string | null;
  cuisine: Cuisine;
  difficulty: Difficulty;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  ingredients: readonly string[];
  steps: readonly string[];
}
```

> **Notes on `Recipe` fields:**
>
> - `translationKey?: string` exists on mock seed recipes for built-in i18n lookup only and should be omitted by the backend.
> - Comments are currently stored under `initialComments` in the frontend `Recipe` interface. Backend may return `initialComments` directly (zero mapping) or `comments` (frontend will map cleanly when wiring `RecipesContext.tsx` — let's align before integration).

---

## 7. Validation Constraints (Mirrored from Frontend Zod Schemas)

| Domain      | Field         | Constraints                                                                               | Source Schema        |
| ----------- | ------------- | ----------------------------------------------------------------------------------------- | -------------------- |
| **Auth**    | `username`    | Trimmed string, `3–20` chars, matches `/^[a-zA-Z0-9_]+$/`                                 | `authSchemas.ts`     |
| **Auth**    | `email`       | Trimmed string, valid email format                                                        | `authSchemas.ts`     |
| **Auth**    | `password`    | Min `8` chars, at least 1 letter (`/[a-zA-Z]/`) and 1 digit (`/[0-9]/`)                   | `authSchemas.ts`     |
| **Profile** | `displayName` | Trimmed string, `2–50` chars                                                              | `profileSchemas.ts`  |
| **Profile** | `bio`         | Trimmed string, `0–160` chars                                                             | `profileSchemas.ts`  |
| **Profile** | `avatar` file | MIME `image/jpeg`, `image/png`, or `image/webp`; max `2 MB` (`2097152` bytes)             | `recipeSchemas.ts`   |
| **Recipe**  | `title`       | Trimmed string, `3–100` chars                                                             | `recipeSchemas.ts`   |
| **Recipe**  | `description` | Trimmed string, `10–300` chars                                                            | `recipeSchemas.ts`   |
| **Recipe**  | `cuisine`     | Enum: `"moroccan" \| "italian" \| "japanese" \| "french" \| "mexican" \| "mediterranean"` | `mockRecipes.ts`     |
| **Recipe**  | `difficulty`  | Enum: `"easy" \| "medium" \| "hard"`                                                      | `mockRecipes.ts`     |
| **Recipe**  | `prepMinutes` | Integer, `1–600`                                                                          | `recipeSchemas.ts`   |
| **Recipe**  | `cookMinutes` | Integer, `0–1440`                                                                         | `recipeSchemas.ts`   |
| **Recipe**  | `servings`    | Integer, `1–50`                                                                           | `recipeSchemas.ts`   |
| **Recipe**  | `ingredients` | `1–30` non-empty trimmed strings                                                          | `recipeSchemas.ts`   |
| **Recipe**  | `steps`       | `1–30` non-empty trimmed strings                                                          | `recipeSchemas.ts`   |
| **Recipe**  | `photo` file  | MIME `image/jpeg`, `image/png`, or `image/webp`; max `2 MB` (`2097152` bytes)             | `recipeSchemas.ts`   |
| **Comment** | `body`        | Non-empty trimmed string (recommended backend cap: `1–1000` chars)                        | `RecipesContext.tsx` |

---

## 8. Frontend `// TODO` Boundary Mapping

| Frontend File                             | Function / Boundary                              | Target Endpoint(s)                                           | Client Helper            |
| ----------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------ | ------------------------ |
| `frontend/src/context/AuthContext.tsx`    | Initial session load (replaces `readStoredUser`) | `GET /api/auth/me`                                           | `apiGet`                 |
| `frontend/src/context/AuthContext.tsx`    | `login`                                          | `POST /api/auth/login`                                       | `apiPost`                |
| `frontend/src/context/AuthContext.tsx`    | `register`                                       | `POST /api/auth/register`                                    | `apiPost`                |
| `frontend/src/context/AuthContext.tsx`    | `loginWith42`                                    | `GET /api/auth/42`                                           | Browser redirect         |
| `frontend/src/context/AuthContext.tsx`    | `updateProfile`                                  | `PATCH /api/users/me`                                        | `apiPatch` / `apiUpload` |
| `frontend/src/context/AuthContext.tsx`    | `logout`                                         | `POST /api/auth/logout`                                      | `apiPost`                |
| `frontend/src/context/RecipesContext.tsx` | Initial feed / detail fetch                      | `GET /api/recipes`, `GET /api/recipes/:id`                   | `apiGet`                 |
| `frontend/src/context/RecipesContext.tsx` | `createRecipe`                                   | `POST /api/recipes` (+ optional `POST /api/uploads`)         | `apiPost` / `apiUpload`  |
| `frontend/src/context/RecipesContext.tsx` | `updateRecipe`                                   | `PATCH /api/recipes/:id`                                     | `apiPatch` / `apiUpload` |
| `frontend/src/context/RecipesContext.tsx` | `deleteRecipe`                                   | `DELETE /api/recipes/:id`                                    | `apiDelete`              |
| `frontend/src/context/RecipesContext.tsx` | `toggleLike`                                     | `POST /api/recipes/:id/like`, `DELETE /api/recipes/:id/like` | `apiPost` / `apiDelete`  |
| `frontend/src/context/RecipesContext.tsx` | `addComment`                                     | `POST /api/recipes/:id/comments`                             | `apiPost`                |
| `frontend/src/context/FriendsContext.tsx` | Directory & friends load                         | `GET /api/users?search=...`, `GET /api/friends`              | `apiGet`                 |
| `frontend/src/context/FriendsContext.tsx` | `sendRequest`                                    | `POST /api/friends/requests`                                 | `apiPost`                |
| `frontend/src/context/FriendsContext.tsx` | `acceptRequest`                                  | `POST /api/friends/requests/:userId/accept`                  | `apiPost`                |
| `frontend/src/context/FriendsContext.tsx` | `declineRequest`                                 | `POST /api/friends/requests/:userId/decline`                 | `apiPost`                |
| `frontend/src/context/FriendsContext.tsx` | `cancelRequest`                                  | `DELETE /api/friends/requests/:userId`                       | `apiDelete`              |
| `frontend/src/context/FriendsContext.tsx` | `removeFriend`                                   | `DELETE /api/friends/:userId`                                | `apiDelete`              |

---

## 9. Backend Security Responsibilities

Client-side validation and routing guards improve UX, but security enforcement must happen on the backend:

- **SQL Injection Prevention:** Always use parameterized queries or the ORM (Prisma) for all database reads and writes, including `search` and `cuisine` filters. Never interpolate user input into raw SQL strings.
- **Server-Side Validation & Authorization:** Re-validate all request payloads and uploaded files (MIME type, magic bytes, and size limits) on the server using the constraints in Section 7. Derive `authorId`/`authorName` from the authenticated session and enforce strict resource ownership (`403 Forbidden`) on `PATCH /api/recipes/:id` and `DELETE /api/recipes/:id`.
- **Secure Session Cookies & Password Storage:** Issue session/JWT cookies with `HttpOnly; Secure; SameSite=Lax; Path=/` (so JavaScript cannot read session tokens) and store password hashes with a strong slow KDF (e.g. Argon2id or bcrypt).
- **Rate Limiting & Anti-Enumeration:** Apply rate limiting to authentication endpoints (`POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/42`) and return consistent `401` (`code: "INVALID_CREDENTIALS"`) errors on failed logins without revealing whether an email exists.
- **Safe OAuth Redirects:** Validate any redirect target on `GET /api/auth/42/callback` to allow only same-origin relative paths and prevent open redirects.
