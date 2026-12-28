import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  COMMENT_JUST_NOW_TOKEN,
  DEFAULT_CUISINE_IMAGES,
  MOCK_RECIPES,
} from "../data/mockRecipes.ts";
import type { Cuisine, Difficulty, Recipe, RecipeComment } from "../data/mockRecipes.ts";
import { storedRecipesStateSchema } from "../schemas/recipeSchemas.ts";

const RECIPES_STORAGE_KEY = "feedme.recipes.state.v1";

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

export interface RecipeAuthorInfo {
  id: string;
  displayName: string;
}

export interface AddCommentPayload {
  authorName: string;
  body: string;
}

export interface RecipesContextValue {
  recipes: readonly Recipe[];
  likedRecipeIds: ReadonlySet<string>;
  createRecipe: (payload: RecipeWritePayload, author: RecipeAuthorInfo) => Recipe;
  updateRecipe: (recipeId: string, payload: RecipeWritePayload) => Recipe | null;
  deleteRecipe: (recipeId: string) => void;
  toggleLike: (recipeId: string) => void;
  addComment: (recipeId: string, payload: AddCommentPayload) => RecipeComment | null;
}

interface PersistedRecipesState {
  recipes: readonly Recipe[];
  likedRecipeIds: readonly string[];
}

const RecipesContext = createContext<RecipesContextValue | null>(null);

function createEntityId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function loadInitialState(): PersistedRecipesState {
  try {
    const raw = window.localStorage.getItem(RECIPES_STORAGE_KEY);
    if (!raw) {
      return { recipes: MOCK_RECIPES, likedRecipeIds: [] };
    }
    const parsed: unknown = JSON.parse(raw);
    const validated = storedRecipesStateSchema.safeParse(parsed);
    if (!validated.success) {
      window.localStorage.removeItem(RECIPES_STORAGE_KEY);
      return { recipes: MOCK_RECIPES, likedRecipeIds: [] };
    }
    return {
      recipes: validated.data.recipes,
      likedRecipeIds: validated.data.likedRecipeIds,
    };
  } catch {
    return { recipes: MOCK_RECIPES, likedRecipeIds: [] };
  }
}

function persistState(state: PersistedRecipesState): void {
  try {
    window.localStorage.setItem(RECIPES_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Guard QuotaExceededError or private browsing storage restrictions gracefully.
    // Retry once with cuisine fallback images for inline data URLs if storage quota was exceeded.
    try {
      const compactRecipes = state.recipes.map((recipe) =>
        recipe.imageUrl.startsWith("data:")
          ? { ...recipe, imageUrl: DEFAULT_CUISINE_IMAGES[recipe.cuisine] }
          : recipe,
      );
      window.localStorage.setItem(
        RECIPES_STORAGE_KEY,
        JSON.stringify({ recipes: compactRecipes, likedRecipeIds: state.likedRecipeIds }),
      );
    } catch {
      // Keep in-memory state working even when localStorage is unavailable.
    }
  }
}

interface RecipesProviderProps {
  children: ReactNode;
}

export function RecipesProvider({ children }: RecipesProviderProps) {
  const [state, setState] = useState<PersistedRecipesState>(() => loadInitialState());

  const likedRecipeIds = useMemo(
    () => new Set<string>(state.likedRecipeIds),
    [state.likedRecipeIds],
  );

  const createRecipe = useCallback(
    (payload: RecipeWritePayload, author: RecipeAuthorInfo): Recipe => {
      // TODO: replace with real /api/recipes POST call
      const resolvedImageUrl =
        payload.imageUrl && payload.imageUrl.trim().length > 0
          ? payload.imageUrl
          : DEFAULT_CUISINE_IMAGES[payload.cuisine];

      const newRecipe: Recipe = {
        id: createEntityId("rcp"),
        authorId: author.id,
        title: payload.title.trim(),
        description: payload.description.trim(),
        imageUrl: resolvedImageUrl,
        cuisine: payload.cuisine,
        difficulty: payload.difficulty,
        prepMinutes: payload.prepMinutes,
        cookMinutes: payload.cookMinutes,
        servings: payload.servings,
        authorName: author.displayName,
        likesCount: 0,
        ingredients: payload.ingredients.map((item) => item.trim()).filter(Boolean),
        steps: payload.steps.map((item) => item.trim()).filter(Boolean),
        initialComments: [],
      };

      setState((prev) => {
        const next: PersistedRecipesState = {
          recipes: [newRecipe, ...prev.recipes],
          likedRecipeIds: prev.likedRecipeIds,
        };
        persistState(next);
        return next;
      });

      return newRecipe;
    },
    [],
  );

  const updateRecipe = useCallback(
    (recipeId: string, payload: RecipeWritePayload): Recipe | null => {
      // TODO: replace with real /api/recipes/:id PATCH/PUT call
      const existing = state.recipes.find((item) => item.id === recipeId);
      if (!existing) return null;

      const resolvedImageUrl =
        payload.imageUrl && payload.imageUrl.trim().length > 0
          ? payload.imageUrl
          : DEFAULT_CUISINE_IMAGES[payload.cuisine];

      const updatedRecipe: Recipe = {
        id: existing.id,
        authorId: existing.authorId,
        title: payload.title.trim(),
        description: payload.description.trim(),
        imageUrl: resolvedImageUrl,
        cuisine: payload.cuisine,
        difficulty: payload.difficulty,
        prepMinutes: payload.prepMinutes,
        cookMinutes: payload.cookMinutes,
        servings: payload.servings,
        authorName: existing.authorName,
        likesCount: existing.likesCount,
        ingredients: payload.ingredients.map((item) => item.trim()).filter(Boolean),
        steps: payload.steps.map((item) => item.trim()).filter(Boolean),
        initialComments: existing.initialComments,
      };

      setState((prev) => {
        const nextRecipes = prev.recipes.map((item) =>
          item.id === recipeId ? updatedRecipe : item,
        );
        const next: PersistedRecipesState = {
          recipes: nextRecipes,
          likedRecipeIds: prev.likedRecipeIds,
        };
        persistState(next);
        return next;
      });

      return updatedRecipe;
    },
    [state.recipes],
  );

  const deleteRecipe = useCallback((recipeId: string): void => {
    // TODO: replace with real /api/recipes/:id DELETE call
    setState((prev) => {
      const next: PersistedRecipesState = {
        recipes: prev.recipes.filter((item) => item.id !== recipeId),
        likedRecipeIds: prev.likedRecipeIds.filter((id) => id !== recipeId),
      };
      persistState(next);
      return next;
    });
  }, []);

  const toggleLike = useCallback((recipeId: string): void => {
    // TODO: replace with real /api/recipes/:id/like POST/DELETE call
    setState((prev) => {
      const exists = prev.likedRecipeIds.includes(recipeId);
      const nextLiked = exists
        ? prev.likedRecipeIds.filter((id) => id !== recipeId)
        : [...prev.likedRecipeIds, recipeId];
      const next: PersistedRecipesState = {
        recipes: prev.recipes,
        likedRecipeIds: nextLiked,
      };
      persistState(next);
      return next;
    });
  }, []);

  const addComment = useCallback(
    (recipeId: string, payload: AddCommentPayload): RecipeComment | null => {
      // TODO: replace with real /api/recipes/:id/comments POST call
      const trimmedBody = payload.body.trim();
      if (!trimmedBody) return null;

      const newComment: RecipeComment = {
        id: createEntityId("cmt"),
        authorName: payload.authorName.trim(),
        body: trimmedBody,
        createdAt: COMMENT_JUST_NOW_TOKEN,
      };

      setState((prev) => {
        const hasRecipe = prev.recipes.some((item) => item.id === recipeId);
        if (!hasRecipe) return prev;
        const next: PersistedRecipesState = {
          recipes: prev.recipes.map((item) =>
            item.id === recipeId
              ? { ...item, initialComments: [newComment, ...item.initialComments] }
              : item,
          ),
          likedRecipeIds: prev.likedRecipeIds,
        };
        persistState(next);
        return next;
      });

      return newComment;
    },
    [],
  );

  const value = useMemo<RecipesContextValue>(
    () => ({
      recipes: state.recipes,
      likedRecipeIds,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      toggleLike,
      addComment,
    }),
    [
      state.recipes,
      likedRecipeIds,
      createRecipe,
      updateRecipe,
      deleteRecipe,
      toggleLike,
      addComment,
    ],
  );

  return <RecipesContext.Provider value={value}>{children}</RecipesContext.Provider>;
}

export function useRecipes(): RecipesContextValue {
  const context = useContext(RecipesContext);
  if (!context) {
    throw new Error("useRecipes must be used within a RecipesProvider");
  }
  return context;
}
