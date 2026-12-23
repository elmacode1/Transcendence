import { NativeSelect, useDirection } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { languages } from "./index.ts";

export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const { setDirection } = useDirection();

  async function changeLanguage(language: string) {
    await i18n.changeLanguage(language);
    document.documentElement.lang = language;
    setDirection(i18n.dir(language)); // "rtl" for Arabic: Mantine mirrors the layout
  }

  return (
    <NativeSelect
      aria-label={t("language")}
      data={languages}
      value={i18n.language}
      onChange={(event) => void changeLanguage(event.currentTarget.value)}
    />
  );
}
