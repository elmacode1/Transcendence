import type { TFunction } from "i18next";
import { z } from "zod";
import { CUISINES, DIFFICULTIES } from "../data/mockRecipes.ts";
import type { Recipe, RecipeComment } from "../data/mockRecipes.ts";

export const ALLOWED_PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

const recipeCommentSchema: z.ZodType<RecipeComment> = z.object({
  id: z.string().min(1),
  authorName: z.string().min(1),
  body: z.string().min(1),
  createdAt: z.string().min(1),
});

export const storedRecipeSchema: z.ZodType<Recipe> = z.object({
  id: z.string().min(1),
  authorId: z.string().min(1),
  translationKey: z.string().min(1).optional(),
  title: z.string().min(1),
  description: z.string().min(1),
  imageUrl: z.string().min(1),
  cuisine: z.enum(CUISINES),
  difficulty: z.enum(DIFFICULTIES),
  prepMinutes: z.number().int().min(1),
  cookMinutes: z.number().int().min(0),
  servings: z.number().int().min(1),
  authorName: z.string().min(1),
  likesCount: z.number().int().min(0),
  ingredients: z.array(z.string().min(1)).min(1),
  steps: z.array(z.string().min(1)).min(1),
  initialComments: z.array(recipeCommentSchema),
});

export const storedRecipesStateSchema = z.object({
  recipes: z.array(storedRecipeSchema),
  likedRecipeIds: z.array(z.string().min(1)),
});

export function createRecipeSchema(t: TFunction) {
  return z.object({
    title: z
      .string()
      .trim()
      .min(3, t("recipeForm.validation.titleMin"))
      .max(100, t("recipeForm.validation.titleMax")),
    description: z
      .string()
      .trim()
      .min(10, t("recipeForm.validation.descriptionMin"))
      .max(300, t("recipeForm.validation.descriptionMax")),
    cuisine: z.enum(CUISINES, { error: t("recipeForm.validation.cuisineInvalid") }),
    difficulty: z.enum(DIFFICULTIES, { error: t("recipeForm.validation.difficultyInvalid") }),
    prepMinutes: z
      .number({ error: t("recipeForm.validation.prepInvalid") })
      .int(t("recipeForm.validation.prepInvalid"))
      .min(1, t("recipeForm.validation.prepRange"))
      .max(600, t("recipeForm.validation.prepRange")),
    cookMinutes: z
      .number({ error: t("recipeForm.validation.cookInvalid") })
      .int(t("recipeForm.validation.cookInvalid"))
      .min(0, t("recipeForm.validation.cookRange"))
      .max(1440, t("recipeForm.validation.cookRange")),
    servings: z
      .number({ error: t("recipeForm.validation.servingsInvalid") })
      .int(t("recipeForm.validation.servingsInvalid"))
      .min(1, t("recipeForm.validation.servingsRange"))
      .max(50, t("recipeForm.validation.servingsRange")),
    ingredients: z
      .array(z.string().trim())
      .transform((items) => items.filter((item) => item.length > 0))
      .pipe(
        z
          .array(z.string().min(1))
          .min(1, t("recipeForm.validation.ingredientsMin"))
          .max(30, t("recipeForm.validation.ingredientsMax")),
      ),
    steps: z
      .array(z.string().trim())
      .transform((items) => items.filter((item) => item.length > 0))
      .pipe(
        z
          .array(z.string().min(1))
          .min(1, t("recipeForm.validation.stepsMin"))
          .max(30, t("recipeForm.validation.stepsMax")),
      ),
  });
}

export type RecipeFormOutput = z.infer<ReturnType<typeof createRecipeSchema>>;

export function validatePhotoFile(file: File, t: TFunction): string | null {
  const isAllowedType = ALLOWED_PHOTO_MIME_TYPES.some((mime) => mime === file.type);
  if (!isAllowedType) {
    return t("recipeForm.validation.photoType");
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return t("recipeForm.validation.photoSize");
  }
  return null;
}
