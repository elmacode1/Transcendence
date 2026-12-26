import { Badge, Box, Button, Card, Divider, Group, Stack, Text, Title } from "@mantine/core";
import type { KeyboardEvent, MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import type { Difficulty, Recipe } from "../data/mockRecipes.ts";

interface RecipeCardProps {
  recipe: Recipe;
  liked: boolean;
  onToggleLike: (recipeId: string) => void;
  onSelect: (recipeId: string) => void;
}

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: "sage",
  medium: "honey",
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

export function RecipeCard({ recipe, liked, onToggleLike, onSelect }: RecipeCardProps) {
  const { t } = useTranslation();

  const title = t(`recipes.${recipe.id}.title`, { defaultValue: recipe.title });
  const description = t(`recipes.${recipe.id}.description`, { defaultValue: recipe.description });
  const likesCount = recipe.likesCount + (liked ? 1 : 0);

  function handleCardKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(recipe.id);
    }
  }

  function handleLikeClick(event: MouseEvent<HTMLButtonElement>) {
    event.stopPropagation();
    onToggleLike(recipe.id);
  }

  function handleLikeKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    event.stopPropagation();
  }

  return (
    <Card
      shadow="sm"
      padding="lg"
      radius="lg"
      role="button"
      tabIndex={0}
      aria-label={t("recipe.openDetail", { title })}
      onClick={() => onSelect(recipe.id)}
      onKeyDown={handleCardKeyDown}
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        cursor: "pointer",
        overflow: "hidden",
        transition: "transform 160ms ease, box-shadow 160ms ease",
      }}
    >
      <Card.Section
        style={{
          position: "relative",
          aspectRatio: "16 / 10",
          overflow: "hidden",
          backgroundColor: "#181715",
        }}
      >
        <img
          src={recipe.imageUrl}
          alt={title}
          loading="lazy"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
          }}
        />

        <Box
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(15, 15, 14, 0.28) 0%, rgba(15, 15, 14, 0.04) 45%, rgba(15, 15, 14, 0.72) 100%)",
            pointerEvents: "none",
          }}
        />

        <Group
          justify="space-between"
          align="center"
          gap="xs"
          wrap="wrap"
          style={{
            position: "absolute",
            insetBlockEnd: "0.75rem",
            insetInline: "0.75rem",
          }}
        >
          <Badge
            size="sm"
            radius="xl"
            style={{
              backgroundColor: "rgba(15, 15, 14, 0.8)",
              color: "#FAF8F5",
              border: "1px solid rgba(250, 248, 245, 0.22)",
              backdropFilter: "blur(6px)",
            }}
          >
            {t(`cuisines.${recipe.cuisine}`)}
          </Badge>

          <Badge
            size="sm"
            radius="xl"
            variant="filled"
            color={DIFFICULTY_COLORS[recipe.difficulty]}
            autoContrast
          >
            {t(`difficulty.${recipe.difficulty}`)}
          </Badge>
        </Group>
      </Card.Section>

      <Stack gap="sm" mt="md" style={{ flex: 1 }}>
        <Title order={3} size="h4" lineClamp={2}>
          {title}
        </Title>

        <Text size="sm" c="dimmed" lineClamp={3} style={{ flex: 1 }}>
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
          variant={liked ? "filled" : "default"}
          color={liked ? "honey" : undefined}
          fw={liked ? 700 : 500}
          leftSection={<HeartIcon filled={liked} />}
          aria-pressed={liked}
          aria-label={liked ? t("recipe.unlike") : t("recipe.like")}
          onClick={handleLikeClick}
          onKeyDown={handleLikeKeyDown}
          style={
            liked
              ? {
                  border: "1px solid transparent",
                  transition: "background-color 140ms ease, color 140ms ease",
                }
              : {
                  backgroundColor: "var(--bistro-pill-bg)",
                  borderColor: "var(--bistro-pill-border)",
                  color: "var(--bistro-pill-text)",
                  transition: "background-color 140ms ease, color 140ms ease",
                }
          }
        >
          {likesCount}
        </Button>
      </Group>
    </Card>
  );
}
