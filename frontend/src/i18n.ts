import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import ar from "./locales/ar.json";
import en from "./locales/en.json";
import fr from "./locales/fr.json";

export const SUPPORTED_LANGUAGES = ["en", "fr", "ar"] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

const LANGUAGE_STORAGE_KEY = "feedme:lang";

export function isRtlLanguage(language: SupportedLanguage): boolean {
  return language === "ar";
}

export function toSupportedLanguage(language: string): SupportedLanguage {
  const baseTag = language.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return SUPPORTED_LANGUAGES.find((item) => item === baseTag) ?? "en";
}

function readStoredLanguage(): SupportedLanguage {
  try {
    if (typeof window === "undefined") return "en";
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (!stored) return "en";
    return toSupportedLanguage(stored);
  } catch {
    return "en";
  }
}

function writeStoredLanguage(language: SupportedLanguage): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    }
  } catch {
    // Guard QuotaExceededError or private-browsing storage restrictions gracefully.
  }
}

void i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    fr: { translation: fr },
    ar: { translation: ar },
  },
  lng: readStoredLanguage(),
  fallbackLng: "en",
  interpolation: {
    escapeValue: false,
  },
});

i18n.on("languageChanged", (language) => {
  writeStoredLanguage(toSupportedLanguage(language));
});

export default i18n;
