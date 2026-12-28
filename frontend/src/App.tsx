import { AppShell, Box, useDirection } from "@mantine/core";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { AppFooter } from "./components/AppFooter.tsx";
import { AppHeader } from "./components/AppHeader.tsx";
import { AuthProvider, useAuth } from "./context/AuthContext.tsx";
import { FriendsProvider } from "./context/FriendsContext.tsx";
import { RecipesProvider, useRecipes } from "./context/RecipesContext.tsx";
import { isRtlLanguage, toSupportedLanguage } from "./i18n.ts";
import { HomePage } from "./pages/HomePage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { NotFoundPage } from "./pages/NotFoundPage.tsx";
import { PrivacyPage } from "./pages/PrivacyPage.tsx";
import { ProfilePage } from "./pages/ProfilePage.tsx";
import { RecipeDetailPage } from "./pages/RecipeDetailPage.tsx";
import { RecipeFormPage } from "./pages/RecipeFormPage.tsx";
import { RegisterPage } from "./pages/RegisterPage.tsx";
import { TermsPage } from "./pages/TermsPage.tsx";
import { RouterProvider, useRouter } from "./router/RouterContext.tsx";
import { buildLoginRedirectPath, sanitizeInternalRedirect } from "./utils/security.ts";

function getRecipePath(recipeId: string): string {
  return `/recipes/${encodeURIComponent(recipeId)}`;
}

function AppContent() {
  const { i18n } = useTranslation();
  const { setDirection } = useDirection();
  const { user } = useAuth();
  const { recipes, likedRecipeIds, toggleLike, deleteRecipe } = useRecipes();
  const { route, fullPath, searchParams, navigate } = useRouter();

  const activeLanguage = toSupportedLanguage(i18n.language);

  useEffect(() => {
    const direction = isRtlLanguage(activeLanguage) ? "rtl" : "ltr";
    document.documentElement.lang = activeLanguage;
    document.documentElement.dir = direction;
    setDirection(direction);
  }, [activeLanguage, setDirection]);

  const targetRecipe =
    route.name === "recipe-detail" || route.name === "edit-recipe"
      ? (recipes.find((item) => item.id === route.recipeId) ?? null)
      : null;

  let redirectTarget: string | null = null;
  if (route.name === "create-recipe" || route.name === "profile") {
    if (!user) {
      redirectTarget = buildLoginRedirectPath(fullPath);
    }
  } else if (route.name === "edit-recipe") {
    if (!user) {
      redirectTarget = buildLoginRedirectPath(fullPath);
    } else if (targetRecipe && targetRecipe.authorId !== user.id) {
      redirectTarget = getRecipePath(targetRecipe.id);
    }
  } else if (route.name === "login" || route.name === "register") {
    if (user) {
      redirectTarget = sanitizeInternalRedirect(searchParams.get("next"));
    }
  }

  useEffect(() => {
    if (redirectTarget !== null) {
      navigate(redirectTarget, { replace: true });
    }
  }, [navigate, redirectTarget]);

  function handleSelectRecipe(recipeId: string) {
    navigate(getRecipePath(recipeId));
  }

  function handleEditRecipe(recipeId: string) {
    navigate(`${getRecipePath(recipeId)}/edit`);
  }

  function handleDeleteRecipe(recipeId: string) {
    deleteRecipe(recipeId);
    navigate("/", { replace: true });
  }

  function renderPage() {
    if (redirectTarget !== null) {
      return null;
    }

    switch (route.name) {
      case "home":
        return <HomePage onSelectRecipe={handleSelectRecipe} />;

      case "recipe-detail":
        if (!targetRecipe) {
          return <NotFoundPage />;
        }
        return (
          <RecipeDetailPage
            key={targetRecipe.id}
            recipe={targetRecipe}
            liked={likedRecipeIds.has(targetRecipe.id)}
            onToggleLike={toggleLike}
            onEditRecipe={handleEditRecipe}
            onDeleteRecipe={handleDeleteRecipe}
            onBackHome={() => navigate("/")}
          />
        );

      case "create-recipe":
        if (!user) {
          return null;
        }
        return (
          <RecipeFormPage
            key="create"
            mode="create"
            onSaved={(recipeId) => navigate(getRecipePath(recipeId), { replace: true })}
            onCancel={() => navigate("/")}
          />
        );

      case "edit-recipe":
        if (!user) {
          return null;
        }
        if (!targetRecipe) {
          return <NotFoundPage />;
        }
        if (targetRecipe.authorId !== user.id) {
          return null;
        }
        return (
          <RecipeFormPage
            key={targetRecipe.id}
            mode="edit"
            initialRecipe={targetRecipe}
            onSaved={(recipeId) => navigate(getRecipePath(recipeId), { replace: true })}
            onCancel={() => handleSelectRecipe(targetRecipe.id)}
          />
        );

      case "profile":
        if (!user) {
          return null;
        }
        return (
          <ProfilePage
            onSelectRecipe={handleSelectRecipe}
            onShareRecipe={() => navigate("/recipes/new")}
            onBackHome={() => navigate("/")}
          />
        );

      case "login":
        if (user) {
          return null;
        }
        return <LoginPage />;

      case "register":
        if (user) {
          return null;
        }
        return <RegisterPage />;

      case "privacy":
        return <PrivacyPage onBackHome={() => navigate("/")} />;

      case "terms":
        return <TermsPage onBackHome={() => navigate("/")} />;

      case "not-found":
        return <NotFoundPage />;
    }
  }

  return (
    <AppShell header={{ height: 64 }} padding={0}>
      <AppHeader />

      <AppShell.Main
        style={{
          backgroundColor: "var(--mantine-color-body)",
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box style={{ flex: 1, paddingBlock: "0.75rem" }}>{renderPage()}</Box>
        <AppFooter />
      </AppShell.Main>
    </AppShell>
  );
}

export function App() {
  return (
    <RouterProvider>
      <AuthProvider>
        <RecipesProvider>
          <FriendsProvider>
            <AppContent />
          </FriendsProvider>
        </RecipesProvider>
      </AuthProvider>
    </RouterProvider>
  );
}
