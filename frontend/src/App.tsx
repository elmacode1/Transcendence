import {
  ActionIcon,
  Anchor,
  AppShell,
  Badge,
  Box,
  Button,
  Container,
  Group,
  Modal,
  Stack,
  Text,
  UnstyledButton,
  useComputedColorScheme,
  useDirection,
  useMantineColorScheme,
} from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ApiHealthBadge } from "./components/ApiHealthBadge.tsx";
import { MOCK_RECIPES } from "./data/mockRecipes.ts";
import { SUPPORTED_LANGUAGES, isRtlLanguage } from "./i18n.ts";
import type { SupportedLanguage } from "./i18n.ts";
import { HomePage } from "./pages/HomePage.tsx";
import { PrivacyPage } from "./pages/PrivacyPage.tsx";
import { RecipeDetailPage } from "./pages/RecipeDetailPage.tsx";
import { TermsPage } from "./pages/TermsPage.tsx";

type Page = "home" | "recipe" | "privacy" | "terms";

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

function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

function toSupportedLanguage(language: string): SupportedLanguage {
  return SUPPORTED_LANGUAGES.find((item) => item === language) ?? "en";
}

export function App() {
  const { t, i18n } = useTranslation();
  const { setDirection } = useDirection();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("dark");
  const [page, setPage] = useState<Page>("home");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [likedRecipeIds, setLikedRecipeIds] = useState<ReadonlySet<string>>(() => new Set());

  const activeLanguage = toSupportedLanguage(i18n.language);
  const isDark = computedColorScheme === "dark";
  const selectedRecipe =
    selectedRecipeId !== null
      ? (MOCK_RECIPES.find((item) => item.id === selectedRecipeId) ?? null)
      : null;

  useEffect(() => {
    document.documentElement.lang = activeLanguage;
    document.documentElement.dir = isRtlLanguage(activeLanguage) ? "rtl" : "ltr";
  }, [activeLanguage]);

  function handleLanguageChange(language: SupportedLanguage) {
    const nextDirection = isRtlLanguage(language) ? "rtl" : "ltr";
    void i18n.changeLanguage(language);
    setDirection(nextDirection);
  }

  function handleToggleColorScheme() {
    setColorScheme(isDark ? "light" : "dark");
  }

  function handleGoHome() {
    setSelectedRecipeId(null);
    setPage("home");
  }

  function handleSelectRecipe(recipeId: string) {
    setSelectedRecipeId(recipeId);
    setPage("recipe");
  }

  function handleToggleLike(recipeId: string) {
    setLikedRecipeIds((prev) => {
      const next = new Set(prev);
      if (next.has(recipeId)) {
        next.delete(recipeId);
      } else {
        next.add(recipeId);
      }
      return next;
    });
  }

  return (
    <>
      <AppShell header={{ height: 64 }} padding={0}>
        <AppShell.Header
          style={{
            backgroundColor: "var(--bistro-surface)",
            borderBottom: "var(--bistro-header-border)",
          }}
        >
          <Container
            size="lg"
            h="100%"
            px={{ base: "xs", sm: "md" }}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.5rem",
            }}
          >
            <Group gap="sm" wrap="nowrap">
              <UnstyledButton
                onClick={handleGoHome}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.375rem",
                  color: "var(--mantine-primary-color-filled)",
                }}
              >
                <BrandIcon />
                <Text fw={800} size="lg">
                  {t("app.name")}
                </Text>
              </UnstyledButton>

              <Button
                variant={page === "home" || page === "recipe" ? "light" : "subtle"}
                size="xs"
                visibleFrom="sm"
                onClick={handleGoHome}
              >
                {t("nav.home")}
              </Button>
            </Group>

            <Group gap={6} wrap="nowrap">
              <Button
                size="xs"
                variant="filled"
                visibleFrom="sm"
                onClick={() => setShareModalOpen(true)}
              >
                {t("nav.shareRecipe")}
              </Button>

              <ActionIcon
                variant="filled"
                color="honey"
                size="md"
                radius="xl"
                hiddenFrom="sm"
                aria-label={t("shareModal.title")}
                onClick={() => setShareModalOpen(true)}
              >
                <PlusIcon />
              </ActionIcon>

              <ActionIcon
                variant="default"
                size="md"
                radius="md"
                aria-label={isDark ? t("nav.switchToLight") : t("nav.switchToDark")}
                onClick={handleToggleColorScheme}
              >
                {isDark ? <SunIcon /> : <MoonIcon />}
              </ActionIcon>

              <Group gap={2} wrap="nowrap" role="group" aria-label={t("nav.languageLabel")}>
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
            </Group>
          </Container>
        </AppShell.Header>

        <AppShell.Main
          style={{
            backgroundColor: "var(--mantine-color-body)",
            minHeight: "100dvh",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <Box style={{ flex: 1, paddingBlock: "0.75rem" }}>
            {page === "home" && (
              <HomePage
                likedRecipeIds={likedRecipeIds}
                onToggleLike={handleToggleLike}
                onSelectRecipe={handleSelectRecipe}
              />
            )}
            {page === "recipe" && selectedRecipe && (
              <RecipeDetailPage
                key={selectedRecipe.id}
                recipe={selectedRecipe}
                liked={likedRecipeIds.has(selectedRecipe.id)}
                onToggleLike={handleToggleLike}
                onBackHome={handleGoHome}
              />
            )}
            {page === "privacy" && <PrivacyPage onBackHome={handleGoHome} />}
            {page === "terms" && <TermsPage onBackHome={handleGoHome} />}
          </Box>

          <Box
            component="footer"
            style={{
              backgroundColor: "var(--bistro-surface)",
              borderTop: "var(--bistro-header-border)",
              paddingBlock: "0.875rem",
            }}
          >
            <Container
              size="lg"
              px={{ base: "xs", sm: "md" }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "0.5rem",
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
                  c={page === "privacy" ? "honey" : "dimmed"}
                  fw={page === "privacy" ? 600 : 400}
                  onClick={() => setPage("privacy")}
                >
                  {t("nav.privacy")}
                </Anchor>
                <Anchor
                  component="button"
                  type="button"
                  size="xs"
                  c={page === "terms" ? "honey" : "dimmed"}
                  fw={page === "terms" ? 600 : 400}
                  onClick={() => setPage("terms")}
                >
                  {t("nav.terms")}
                </Anchor>
                <ApiHealthBadge />
              </Group>
            </Container>
          </Box>
        </AppShell.Main>
      </AppShell>

      <Modal
        opened={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        title={t("shareModal.title")}
      >
        <Stack gap="md">
          <div>
            <Badge variant="light" color="honey" radius="xl">
              {t("shareModal.badge")}
            </Badge>
          </div>
          <Text size="sm" c="dimmed" style={{ lineHeight: 1.6 }}>
            {t("shareModal.description")}
          </Text>
          <Group justify="flex-end">
            <Button onClick={() => setShareModalOpen(false)}>{t("shareModal.close")}</Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}
