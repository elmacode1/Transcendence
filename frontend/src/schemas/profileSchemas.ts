import type { TFunction } from "i18next";
import { z } from "zod";

export const PROFILE_DISPLAY_NAME_MIN = 2;
export const PROFILE_DISPLAY_NAME_MAX = 50;
export const PROFILE_BIO_MAX = 160;

export function createProfileSchema(t: TFunction) {
  return z.object({
    displayName: z
      .string()
      .trim()
      .min(PROFILE_DISPLAY_NAME_MIN, t("profile.validation.displayNameMin"))
      .max(PROFILE_DISPLAY_NAME_MAX, t("profile.validation.displayNameMax")),
    bio: z.string().trim().max(PROFILE_BIO_MAX, t("profile.validation.bioMax")),
  });
}

export type ProfileFormValues = z.infer<ReturnType<typeof createProfileSchema>>;
