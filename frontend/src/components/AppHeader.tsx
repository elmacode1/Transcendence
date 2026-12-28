import {
  ActionIcon,
  Anchor,
  AppShell,
  Avatar,
  Box,
  Button,
  Container,
  Group,
  Indicator,
  Menu,
  Text,
  UnstyledButton,
  useComputedColorScheme,
  useMantineColorScheme,
} from "@mantine/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext.tsx";
import { SUPPORTED_LANGUAGES, isRtlLanguage, toSupportedLanguage } from "../i18n.ts";
import type { SupportedLanguage } from "../i18n.ts";
import { useRouter } from "../router/RouterContext.tsx";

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

function LogoutIcon({ mirror = false }: { mirror?: boolean }) {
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
      style={mirror ? { transform: "scaleX(-1)" } : undefined}
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  );
}

function getUserInitials(displayName: string): string {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "FM";
  const first = words[0]?.charAt(0) ?? "";
  const second = words.length > 1 ? (words[words.length - 1]?.charAt(0) ?? "") : "";
  return `${first}${second}`.toUpperCase();
}

export function AppHeader() {
  const { t, i18n } = useTranslation();
  const { setColorScheme } = useMantineColorScheme();
  const computedColorScheme = useComputedColorScheme("dark");
  const { user, logout } = useAuth();
  const { route, navigate, handleLinkClick } = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const activeLanguage = toSupportedLanguage(i18n.language);
  const isRtl = isRtlLanguage(activeLanguage);
  const isDark = computedColorScheme === "dark";
  const isRecipesActive = route.name === "home" || route.name === "recipe-detail";
  const isAuthRoute = route.name === "login" || route.name === "register";

  function handleLanguageChange(language: SupportedLanguage) {
    void i18n.changeLanguage(language);
  }

  function handleToggleColorScheme() {
    setColorScheme(isDark ? "light" : "dark");
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    const isProtectedRoute =
      route.name === "create-recipe" || route.name === "edit-recipe" || route.name === "profile";
    setIsLoggingOut(true);
    try {
      if (isProtectedRoute) {
        navigate("/", { replace: true });
      }
      await logout();
    } catch {
      // Guard against unhandled promise rejections if logout fails.
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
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
          <Anchor
            href="/"
            underline="never"
            onClick={(event) => handleLinkClick(event, "/")}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.375rem",
              color: "var(--mantine-primary-color-filled)",
            }}
          >
            <BrandIcon />
            <Text fw={800} size="lg" component="span">
              {t("app.name")}
            </Text>
          </Anchor>

          <Button
            component="a"
            href="/"
            variant={isRecipesActive ? "light" : "subtle"}
            size="xs"
            visibleFrom="sm"
            onClick={(event) => handleLinkClick(event, "/")}
          >
            {t("nav.home")}
          </Button>
        </Group>

        <Group gap={6} wrap="nowrap">
          <Button
            component="a"
            href="/recipes/new"
            size="xs"
            variant="filled"
            visibleFrom="sm"
            onClick={(event) => handleLinkClick(event, "/recipes/new")}
          >
            {t("nav.shareRecipe")}
          </Button>

          <ActionIcon
            component="a"
            href="/recipes/new"
            variant="filled"
            color="honey"
            size="md"
            radius="xl"
            hiddenFrom="sm"
            aria-label={t("recipeForm.createTitle")}
            onClick={(event) => handleLinkClick(event, "/recipes/new")}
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

                <Menu.Item
                  component="a"
                  href="/profile"
                  leftSection={<UserIcon />}
                  onClick={(event) => handleLinkClick(event, "/profile")}
                >
                  {t("nav.profile")}
                </Menu.Item>

                <Menu.Item
                  color="red"
                  leftSection={<LogoutIcon mirror={isRtl} />}
                  disabled={isLoggingOut}
                  onClick={() => void handleLogout()}
                >
                  {t("nav.logOut")}
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          ) : (
            <>
              <Button
                component="a"
                href="/login"
                size="xs"
                variant={isAuthRoute ? "light" : "default"}
                visibleFrom="sm"
                onClick={(event) => handleLinkClick(event, "/login")}
              >
                {t("nav.logIn")}
              </Button>

              <ActionIcon
                component="a"
                href="/login"
                variant={isAuthRoute ? "light" : "default"}
                size="md"
                radius="md"
                hiddenFrom="sm"
                aria-label={t("nav.logIn")}
                onClick={(event) => handleLinkClick(event, "/login")}
              >
                <UserIcon />
              </ActionIcon>
            </>
          )}
        </Group>
      </Container>
    </AppShell.Header>
  );
}
