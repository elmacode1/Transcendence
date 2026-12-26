import {
  Anchor,
  AppShell,
  Button,
  Container,
  Group,
  Text,
  UnstyledButton,
  useDirection,
} from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiHealthBadge } from "./components/ApiHealthBadge.tsx";
import { SUPPORTED_LANGUAGES, isRtlLanguage } from "./i18n.ts";
import type { SupportedLanguage } from "./i18n.ts";
import { HomePage } from "./pages/HomePage.tsx";
import { PrivacyPage } from "./pages/PrivacyPage.tsx";
import { TermsPage } from "./pages/TermsPage.tsx";

type Page = "home" | "privacy" | "terms";

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: "EN",
  fr: "FR",
  ar: "AR",
};

function BrandIcon() {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 11h16a8 8 0 0 1-16 0Z" />
      <path d="M7 19h10" />
      <path d="M9 7c0-1.2.8-2 .8-3" />
      <path d="M14.5 7c0-1.2.8-2 .8-3" />
    </svg>
  );
}

function toSupportedLanguage(language: string): SupportedLanguage {
  return SUPPORTED_LANGUAGES.find((item) => item === language) ?? "en";
}

export function App() {
  const { t, i18n } = useTranslation();
  const { setDirection } = useDirection();
  const [page, setPage] = useState<Page>("home");

  const activeLanguage = toSupportedLanguage(i18n.language);

  useEffect(() => {
    document.documentElement.lang = activeLanguage;
    document.documentElement.dir = isRtlLanguage(activeLanguage) ? "rtl" : "ltr";
  }, [activeLanguage]);

  function handleLanguageChange(language: SupportedLanguage) {
    const nextDirection = isRtlLanguage(language) ? "rtl" : "ltr";
    void i18n.changeLanguage(language);
    setDirection(nextDirection);
  }

  return (
    <AppShell header={{ height: 64 }} footer={{ height: { base: 88, sm: 56 } }} padding="md">
      <AppShell.Header>
        <Container
          size="lg"
          h="100%"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
            paddingInline: "1rem",
          }}
        >
          <Group gap="md" wrap="nowrap">
            <UnstyledButton
              onClick={() => setPage("home")}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                color: "var(--mantine-color-terracotta-7)",
              }}
            >
              <BrandIcon />
              <Text fw={800} size="lg">
                {t("app.name")}
              </Text>
            </UnstyledButton>

            <Button
              variant={page === "home" ? "light" : "subtle"}
              size="xs"
              onClick={() => setPage("home")}
            >
              {t("nav.home")}
            </Button>
          </Group>

          <Group gap={4} wrap="nowrap" role="group" aria-label={t("nav.languageLabel")}>
            {SUPPORTED_LANGUAGES.map((lang) => {
              const isActive = activeLanguage === lang;
              return (
                <Button
                  key={lang}
                  size="compact-xs"
                  variant={isActive ? "filled" : "subtle"}
                  aria-pressed={isActive}
                  onClick={() => handleLanguageChange(lang)}
                >
                  {LANGUAGE_LABELS[lang]}
                </Button>
              );
            })}
          </Group>
        </Container>
      </AppShell.Header>

      <AppShell.Main style={{ backgroundColor: "#fcf9f4" }}>
        {page === "home" && <HomePage />}
        {page === "privacy" && <PrivacyPage onBackHome={() => setPage("home")} />}
        {page === "terms" && <TermsPage onBackHome={() => setPage("home")} />}
      </AppShell.Main>

      <AppShell.Footer>
        <Container
          size="lg"
          h="100%"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "0.5rem",
            paddingInline: "1rem",
          }}
        >
          <Text size="xs" c="dimmed">
            {t("footer.copyright", { year: 2026 })}
          </Text>

          <Group gap="md" wrap="wrap">
            <Anchor
              component="button"
              type="button"
              size="xs"
              c={page === "privacy" ? "terracotta.7" : "dimmed"}
              fw={page === "privacy" ? 600 : 400}
              onClick={() => setPage("privacy")}
            >
              {t("nav.privacy")}
            </Anchor>
            <Anchor
              component="button"
              type="button"
              size="xs"
              c={page === "terms" ? "terracotta.7" : "dimmed"}
              fw={page === "terms" ? 600 : 400}
              onClick={() => setPage("terms")}
            >
              {t("nav.terms")}
            </Anchor>
            <ApiHealthBadge />
          </Group>
        </Container>
      </AppShell.Footer>
    </AppShell>
  );
}
