import { Badge, Button, Card, Divider, Group, Stack, Text, Title } from "@mantine/core";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { Difficulty, Recipe } from "../data/mockRecipes.ts";

interface RecipeCardProps {
  recipe: Recipe;
}

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: "teal",
  medium: "orange",
  hard: "red",
};

function ClockIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ServingsIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function RecipeCard({ recipe }: RecipeCardProps) {
  const { t } = useTranslation();
  const [liked, setLiked] = useState(false);

  const title = t(`recipes.${recipe.id}.title`, { defaultValue: recipe.title });
  const description = t(`recipes.${recipe.id}.description`, { defaultValue: recipe.description });
  const likesCount = recipe.likesCount + (liked ? 1 : 0);

  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="md"
      withBorder
      style={{ display: "flex", flexDirection: "column", height: "100%" }}
    >
      <Stack gap="sm" style={{ flex: 1 }}>
        <Group justify="space-between" gap="xs" wrap="wrap">
          <Badge variant="light" color="terracotta">
            {t(`cuisines.${recipe.cuisine}`)}
          </Badge>
          <Badge variant="outline" color={DIFFICULTY_COLORS[recipe.difficulty]}>
            {t(`difficulty.${recipe.difficulty}`)}
          </Badge>
        </Group>

        <Title order={3} size="h4">
          {title}
        </Title>

        <Text size="sm" c="dimmed" style={{ flex: 1 }}>
          {description}
        </Text>

        <Group gap="md" c="dimmed" wrap="wrap">
          <Group gap={6} wrap="nowrap">
            <ClockIcon />
            <Text size="xs">
              {t("recipe.prep")} {t("recipe.minutes", { count: recipe.prepMinutes })} ·{" "}
              {t("recipe.cook")} {t("recipe.minutes", { count: recipe.cookMinutes })}
            </Text>
          </Group>
          <Group gap={6} wrap="nowrap">
            <ServingsIcon />
            <Text size="xs">{t("recipe.servings", { count: recipe.servings })}</Text>
          </Group>
        </Group>
      </Stack>

      <Divider my="sm" />

      <Group justify="space-between" align="center" gap="xs">
        <Text size="xs" c="dimmed">
          {t("recipe.by", { author: recipe.authorName })}
        </Text>
        <Button
          size="xs"
          radius="xl"
          variant={liked ? "filled" : "light"}
          color="terracotta"
          leftSection={<HeartIcon filled={liked} />}
          aria-pressed={liked}
          aria-label={liked ? t("recipe.unlike") : t("recipe.like")}
          onClick={() => setLiked((prev) => !prev)}
        >
          {likesCount}
        </Button>
      </Group>
    </Card>
  );
}
