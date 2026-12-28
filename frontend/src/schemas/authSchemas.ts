import type { TFunction } from "i18next";
import { z } from "zod";
import type { AuthUser } from "../types/auth.ts";

const USERNAME_PATTERN = /^[a-zA-Z0-9_]+$/;
const HAS_LETTER_PATTERN = /[a-zA-Z]/;
const HAS_NUMBER_PATTERN = /[0-9]/;

export const authUserSchema: z.ZodType<AuthUser> = z.object({
  id: z.string().min(1),
  username: z.string().min(1),
  email: z.email(),
  displayName: z.string().min(1),
  bio: z.string().optional(),
  avatarUrl: z.string().nullable(),
  isOnline: z.boolean(),
});

export function createLoginSchema(t: TFunction) {
  return z.object({
    email: z
      .string()
      .trim()
      .min(1, t("auth.validation.emailRequired"))
      .pipe(z.email(t("auth.validation.emailInvalid"))),
    password: z.string().min(1, t("auth.validation.passwordRequired")),
  });
}

export function createRegisterSchema(t: TFunction) {
  return z
    .object({
      username: z
        .string()
        .trim()
        .min(3, t("auth.validation.usernameMin"))
        .max(20, t("auth.validation.usernameMax"))
        .regex(USERNAME_PATTERN, t("auth.validation.usernamePattern")),
      email: z
        .string()
        .trim()
        .min(1, t("auth.validation.emailRequired"))
        .pipe(z.email(t("auth.validation.emailInvalid"))),
      password: z
        .string()
        .min(8, t("auth.validation.passwordMin"))
        .regex(HAS_LETTER_PATTERN, t("auth.validation.passwordLetter"))
        .regex(HAS_NUMBER_PATTERN, t("auth.validation.passwordNumber")),
      confirmPassword: z.string().min(1, t("auth.validation.confirmPasswordRequired")),
      acceptTerms: z.boolean().refine((accepted) => accepted, {
        message: t("auth.validation.acceptTermsRequired"),
      }),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("auth.validation.confirmPasswordMatch"),
      path: ["confirmPassword"],
    });
}

export type LoginFormValues = z.infer<ReturnType<typeof createLoginSchema>>;
export type RegisterFormValues = z.infer<ReturnType<typeof createRegisterSchema>>;

export interface ValidationIssueLike {
  readonly path: readonly PropertyKey[];
  readonly message: string;
}

export function extractFieldErrors<K extends string>(
  issues: readonly ValidationIssueLike[],
  fields: readonly K[],
): Partial<Record<K, string>> {
  const errors: Partial<Record<K, string>> = {};
  for (const issue of issues) {
    const firstPath = issue.path[0];
    if (typeof firstPath !== "string") continue;
    const matchedField = fields.find((field) => field === firstPath);
    if (matchedField && errors[matchedField] === undefined) {
      errors[matchedField] = issue.message;
    }
  }
  return errors;
}
