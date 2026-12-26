import {
  ActionIcon,
  Anchor,
  AppShell,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Group,
  Indicator,
  Menu,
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
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import { RecipesProvider, useRecipes } from "./context/RecipesContext.tsx";
import { SUPPORTED_LANGUAGES, isRtlLanguage } from "./i18n.ts";
import type { SupportedLanguage } from "./i18n.ts";
import { HomePage } from "./pages/HomePage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { PrivacyPage } from "./pages/PrivacyPage.tsx";
import { RecipeDetailPage } from "./pages/RecipeDetailPage.tsx";
import { RecipeFormPage } from "./pages/RecipeFormPage.tsx";
import { RegisterPage } from "./pages/RegisterPage.tsx";
import { TermsPage } from "./pages/TermsPage.tsx";

type Page =
  "home" | "recipe" | "create-recipe" | "edit-recipe" | "privacy" | "terms" | "login" | "register";

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: "EN",
  fr: "FR",
  ar: "AR",
};

const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  en: "English",
  fr: "Français",
  ar: "العربية",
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

function UserIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M20 21a8 8 0 0 0-16 0" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

function toSupportedLanguage(language: string): SupportedLanguage {
  return SUPPORTED_LANGUAGES.find((item) => item === language) ?? "en";
}

function getUserInitials(displayName: string): string {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "FM";
  const first = words[0]?.charAt(0) ?? "";
  const second = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

function AppContent() {
  const { t, i18n } = useTranslation();
  const { setDirection } = useDirection();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("dark");
  const { user, logout } = useAuth();
  const { recipes, likedRecipeIds, toggleLike, deleteRecipe } = useRecipes();
  const [page, setPage] = useState<Page>("home");
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [editingRecipeId, setEditingRecipeId] = useState<string | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [loginSharePrompt, setLoginSharePrompt] = useState(false);

  const activeLanguage = toSupportedLanguage(i18n.language);
  const isDark = computedColorScheme === "dark";
  const selectedRecipe =
    selectedRecipeId !== null
      ? (recipes.find((item) => item.id === selectedRecipeId) ?? null)
      : null;
  const editingRecipe =
    editingRecipeId !== null ? (recipes.find((item) => item.id === editingRecipeId) ?? null) : null;
  const editableRecipe =
    user !== null && editingRecipe !== null && editingRecipe.authorId === user.id
      ? editingRecipe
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
    setEditingRecipeId(null);
    setLoginSharePrompt(false);
    setPage("home");
  }

  function handleSelectRecipe(recipeId: string) {
    setSelectedRecipeId(recipeId);
    setEditingRecipeId(null);
    setLoginSharePrompt(false);
    setPage("recipe");
  }

  function handleOpenLogin(fromShare = false) {
    setSelectedRecipeId(null);
    setEditingRecipeId(null);
    setLoginSharePrompt(fromShare);
    setPage("login");
  }

  function handleOpenRegister() {
    setSelectedRecipeId(null);
    setEditingRecipeId(null);
    setLoginSharePrompt(false);
    setPage("register");
  }

  function handleShareClick() {
    if (!user) {
      handleOpenLogin(true);
      return;
    }
    setEditingRecipeId(null);
    setLoginSharePrompt(false);
    setPage("create-recipe");
  }

  function handleEditRecipe(recipeId: string) {
    if (!user) {
      handleOpenLogin(false);
      return;
    }
    const target = recipes.find((item) => item.id === recipeId);
    if (!target || target.authorId !== user.id) {
      handleGoHome();
      return;
    }
    setSelectedRecipeId(recipeId);
    setEditingRecipeId(recipeId);
    setPage("edit-recipe");
  }

  function handleDeleteRecipe(recipeId: string) {
    deleteRecipe(recipeId);
    setSelectedRecipeId(null);
    setEditingRecipeId(null);
    setPage("home");
  }

  function handleRecipeSaved(recipeId: string) {
    setEditingRecipeId(null);
    setSelectedRecipeId(recipeId);
    setPage("recipe");
  }

  async function handleLogout() {
    await logout();
    setProfileModalOpen(false);
    setEditingRecipeId(null);
    if (page === "create-recipe" || page === "edit-recipe") {
      setSelectedRecipeId(null);
      setPage("home");
    }
  }

  return (
    <>
      <AppShell header={{ height: 64 }} padding={0}>
        <AppShell.Header
          style={{
            backgroundColor: "var(--bistro-surface)",
            borderBlockEnd: "var(--bistro-header-border)",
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
              <Button size="xs" variant="filled" visibleFrom="sm" onClick={handleShareClick}>
                {t("nav.shareRecipe")}
              </Button>

              <ActionIcon
                variant="filled"
                color="honey"
                size="md"
                radius="xl"
                hiddenFrom="sm"
                aria-label={t("recipeForm.createTitle")}
                onClick={handleShareClick}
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

              <Group
                gap={2}
                wrap="nowrap"
                visibleFrom="sm"
                role="group"
                aria-label={t("nav.languageLabel")}
              >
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

              <Menu position="bottom-end" width={150}>
                <Menu.Target>
                  <Button
                    size="compact-sm"
                    variant="default"
                    hiddenFrom="sm"
                    px="xs"
                    aria-label={t("nav.languageLabel")}
                  >
                    {LANGUAGE_LABELS[activeLanguage]}
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  {SUPPORTED_LANGUAGES.map((lang) => {
                    const isActive = activeLanguage === lang;
                    return (
                      <Menu.Item
                        key={lang}
                        fw={isActive ? 700 : 400}
                        c={isActive ? "honey" : undefined}
                        onClick={() => handleLanguageChange(lang)}
                      >
                        <Group justify="space-between" gap="xs" wrap="nowrap">
                          <span>{LANGUAGE_NAMES[lang]}</span>
                          <Text component="span" size="xs" c={isActive ? "honey" : "dimmed"}>
                            {LANGUAGE_LABELS[lang]}
                          </Text>
                        </Group>
                      </Menu.Item>
                    );
                  })}
                </Menu.Dropdown>
              </Menu>

              {user ? (
                <Menu position="bottom-end" width={220}>
                  <Menu.Target>
                    <UnstyledButton
                      aria-label={t("nav.accountMenu")}
                      style={{
                        borderRadius: "9999px",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <Indicator
                        color="sage"
                        size={9}
                        offset={3}
                        position="bottom-end"
                        withBorder
                        disabled={!user.isOnline}
                      >
                        <Avatar
                          src={user.avatarUrl}
                          alt={user.displayName}
                          size={32}
                          radius="xl"
                          color="honey"
                        >
                          {getUserInitials(user.displayName)}
                        </Avatar>
                      </Indicator>
                    </UnstyledButton>
                  </Menu.Target>

                  <Menu.Dropdown>
                    <Box style={{ paddingInline: "0.75rem", paddingBlock: "0.5rem" }}>
                      <Text size="sm" fw={600} truncate>
                        {user.displayName}
                      </Text>
                      <Text size="xs" c="dimmed" truncate>
                        @{user.username}
                      </Text>
                    </Box>

                    <Menu.Divider />

                    <Menu.Item leftSection={<UserIcon />} onClick={() => setProfileModalOpen(true)}>
                      {t("nav.profile")}
                    </Menu.Item>

                    <Menu.Item
                      color="red"
                      leftSection={<LogoutIcon />}
                      onClick={() => void handleLogout()}
                    >
                      {t("nav.logOut")}
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              ) : (
                <>
                  <Button
                    size="xs"
                    variant={page === "login" || page === "register" ? "light" : "default"}
                    visibleFrom="sm"
                    onClick={() => handleOpenLogin(false)}
                  >
                    {t("nav.logIn")}
                  </Button>

                  <ActionIcon
                    variant={page === "login" || page === "register" ? "light" : "default"}
                    size="md"
                    radius="md"
                    hiddenFrom="sm"
                    aria-label={t("nav.logIn")}
                    onClick={() => handleOpenLogin(false)}
                  >
                    <UserIcon />
                  </ActionIcon>
                </>
              )}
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
            {page === "home" && <HomePage onSelectRecipe={handleSelectRecipe} />}
            {page === "recipe" &&
              (selectedRecipe ? (
                <RecipeDetailPage
                  key={selectedRecipe.id}
                  recipe={selectedRecipe}
                  liked={likedRecipeIds.has(selectedRecipe.id)}
                  onToggleLike={toggleLike}
                  onEditRecipe={handleEditRecipe}
                  onDeleteRecipe={handleDeleteRecipe}
                  onBackHome={handleGoHome}
                />
              ) : (
                <HomePage onSelectRecipe={handleSelectRecipe} />
              ))}
            {page === "create-recipe" &&
              (user ? (
                <RecipeFormPage
                  key="create"
                  mode="create"
                  onSaved={handleRecipeSaved}
                  onCancel={handleGoHome}
                />
              ) : (
                <LoginPage
                  onSuccess={() => setPage("create-recipe")}
                  onSwitchToRegister={handleOpenRegister}
                  onBackHome={handleGoHome}
                  showSharePrompt
                />
              ))}
            {page === "edit-recipe" &&
              (editableRecipe ? (
                <RecipeFormPage
                  key={editableRecipe.id}
                  mode="edit"
                  initialRecipe={editableRecipe}
                  onSaved={handleRecipeSaved}
                  onCancel={() => handleSelectRecipe(editableRecipe.id)}
                />
              ) : (
                <HomePage onSelectRecipe={handleSelectRecipe} />
              ))}
            {page === "login" && (
              <LoginPage
                onSuccess={handleGoHome}
                onSwitchToRegister={handleOpenRegister}
                onBackHome={handleGoHome}
                showSharePrompt={loginSharePrompt}
              />
            )}
            {page === "register" && (
              <RegisterPage
                onSuccess={handleGoHome}
                onSwitchToLogin={() => handleOpenLogin(false)}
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
              borderBlockStart: "var(--bistro-header-border)",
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
        opened={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title={t("profileModal.title")}
      >
        <Stack gap="md">
          <div>
            <Badge variant="light" color="sage" radius="xl">
              {t("profileModal.badge")}
            </Badge>
          </div>
          {user && (
            <Group gap="sm" wrap="nowrap">
              <Indicator
                color="sage"
                size={9}
                offset={3}
                position="bottom-end"
                withBorder
                disabled={!user.isOnline}
              >
                <Avatar
                  src={user.avatarUrl}
                  alt={user.displayName}
                  size={44}
                  radius="xl"
                  color="honey"
                >
                  {getUserInitials(user.displayName)}
                </Avatar>
              </Indicator>
              <Box style={{ minWidth: 0 }}>
                <Text fw={600} size="sm" truncate>
                  {user.displayName}
                </Text>
                <Text size="xs" c="dimmed" truncate>
                  @{user.username} · {user.email}
                </Text>
              </Box>
            </Group>
          )}
          <Text size="sm" c="dimmed" style={{ lineHeight: 1.6 }}>
            {t("profileModal.description")}
          </Text>
          <Group justify="flex-end">
            <Button onClick={() => setProfileModalOpen(false)}>{t("profileModal.close")}</Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

export function App() {
  return (
    <AuthProvider>
      <RecipesProvider>
        <AppContent />
      </RecipesProvider>
    </AuthProvider>
  );
}
