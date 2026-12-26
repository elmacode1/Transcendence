import {
  Button,
  Chip,
  Container,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { RecipeCard } from "../components/RecipeCard.tsx";
import { CUISINES, MOCK_RECIPES } from "../data/mockRecipes.ts";
import type { Cuisine } from "../data/mockRecipes.ts";

type CuisineFilter = Cuisine | "all";

interface HomePageProps {
  likedRecipeIds: ReadonlySet<string>;
  onToggleLike: (recipeId: string) => void;
  onSelectRecipe: (recipeId: string) => void;
}

function isCuisineFilter(value: string): value is CuisineFilter {
  return value === "all" || CUISINES.some((cuisine) => cuisine === value);
}

function SearchIcon() {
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
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export function HomePage({ likedRecipeIds, onToggleLike, onSelectRecipe }: HomePageProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState<CuisineFilter>("all");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredRecipes = MOCK_RECIPES.filter((recipe) => {
    if (selectedCuisine !== "all" && recipe.cuisine !== selectedCuisine) {
      return false;
    }
    if (!normalizedQuery) return true;

    const localizedTitle = t(`recipes.${recipe.id}.title`, { defaultValue: recipe.title });
    const localizedDescription = t(`recipes.${recipe.id}.description`, {
      defaultValue: recipe.description,
    });
    const localizedCuisine = t(`cuisines.${recipe.cuisine}`);

    const searchableText = [
      localizedTitle,
      localizedDescription,
      localizedCuisine,
      recipe.title,
      recipe.description,
      recipe.authorName,
      ...recipe.ingredients,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });

  function resetFilters() {
    setSearchQuery("");
    setSelectedCuisine("all");
  }

  return (
    <Container size="lg" py="md">
      <Stack gap="lg">
        <Stack gap="xs">
          <Title order={1}>{t("home.title")}</Title>
          <Text c="dimmed">{t("home.subtitle")}</Text>
        </Stack>

        <Stack gap="sm">
          <TextInput
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.currentTarget.value)}
            placeholder={t("home.searchPlaceholder")}
            aria-label={t("home.searchLabel")}
            leftSection={<SearchIcon />}
            size="md"
          />

          <Chip.Group
            multiple={false}
            value={selectedCuisine}
            onChange={(value) => {
              if (isCuisineFilter(value)) {
                setSelectedCuisine(value);
              }
            }}
          >
            <Group gap="xs" wrap="wrap" role="group" aria-label={t("home.cuisineFilterLabel")}>
              <Chip
                value="all"
                variant="filled"
                size="sm"
                styles={
                  selectedCuisine === "all"
                    ? {
                        label: {
                          borderColor: "transparent",
                          fontWeight: 600,
                        },
                      }
                    : {
                        label: {
                          backgroundColor: "var(--bistro-pill-bg)",
                          borderColor: "var(--bistro-pill-border)",
                          color: "var(--bistro-pill-text)",
                          fontWeight: 500,
                        },
                      }
                }
              >
                {t("home.allCuisines")}
              </Chip>

              {CUISINES.map((cuisine) => {
                const isSelected = selectedCuisine === cuisine;
                return (
                  <Chip
                    key={cuisine}
                    value={cuisine}
                    variant="filled"
                    size="sm"
                    styles={
                      isSelected
                        ? {
                            label: {
                              borderColor: "transparent",
                              fontWeight: 600,
                            },
                          }
                        : {
                            label: {
                              backgroundColor: "var(--bistro-pill-bg)",
                              borderColor: "var(--bistro-pill-border)",
                              color: "var(--bistro-pill-text)",
                              fontWeight: 500,
                            },
                          }
                    }
                  >
                    {t(`cuisines.${cuisine}`)}
                  </Chip>
                );
              })}
            </Group>
          </Chip.Group>
        </Stack>

        <Text size="sm" c="dimmed">
          {t("home.resultsCount", { count: filteredRecipes.length })}
        </Text>

        {filteredRecipes.length > 0 ? (
          <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="lg">
            {filteredRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                liked={likedRecipeIds.has(recipe.id)}
                onToggleLike={onToggleLike}
                onSelect={onSelectRecipe}
              />
            ))}
          </SimpleGrid>
        ) : (
          <Paper
            shadow="sm"
            radius="lg"
            p="xl"
            ta="center"
            style={{ border: "var(--bistro-card-border)" }}
          >
            <Stack align="center" gap="sm">
              <Title order={3}>{t("home.emptyTitle")}</Title>
              <Text size="sm" c="dimmed">
                {t("home.emptyDescription")}
              </Text>
              <Button variant="light" onClick={resetFilters}>
                {t("home.clearFilters")}
              </Button>
            </Stack>
          </Paper>
        )}
      </Stack>
    </Container>
  );
}
