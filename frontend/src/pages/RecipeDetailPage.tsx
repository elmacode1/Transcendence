import {
  Badge,
  Box,
  Button,
  Checkbox,
  Container,
  Divider,
  Grid,
  Group,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
  useDirection,
} from "@mantine/core";
import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { Difficulty, Recipe } from "../data/mockRecipes.ts";

interface RecipeDetailPageProps {
  recipe: Recipe;
  liked: boolean;
  onToggleLike: (recipeId: string) => void;
  onBackHome: () => void;
}

interface LocalComment {
  id: string;
  authorName: string;
  body: string;
  createdAt: string;
}

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  easy: "sage",
  medium: "honey",
  hard: "red",
};

function parseStringList(value: unknown, fallback: readonly string[]): readonly string[] {
  if (Array.isArray(value) && value.every((item): item is string => typeof item === "string")) {
    return value;
  }
  return fallback;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "?";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

function BackArrowIcon({ rtl }: { rtl: boolean }) {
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
      style={{ transform: rtl ? "scaleX(-1)" : undefined }}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="16"
      height="16"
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

export function RecipeDetailPage({
  recipe,
  liked,
  onToggleLike,
  onBackHome,
}: RecipeDetailPageProps) {
  const { t } = useTranslation();
  const { dir } = useDirection();
  const [checkedIngredients, setCheckedIngredients] = useState<ReadonlySet<number>>(
    () => new Set(),
  );
  const [postedComments, setPostedComments] = useState<readonly LocalComment[]>([]);
  const [authorInput, setAuthorInput] = useState("");
  const [commentInput, setCommentInput] = useState("");

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const title = t(`recipes.${recipe.id}.title`, { defaultValue: recipe.title });
  const description = t(`recipes.${recipe.id}.description`, { defaultValue: recipe.description });
  const ingredients = parseStringList(
    t(`recipes.${recipe.id}.ingredients`, { returnObjects: true }),
    recipe.ingredients,
  );
  const steps = parseStringList(
    t(`recipes.${recipe.id}.steps`, { returnObjects: true }),
    recipe.steps,
  );

  const initialLocalizedComments: readonly LocalComment[] = recipe.initialComments.map(
    (comment) => ({
      id: comment.id,
      authorName: comment.authorName,
      body: t(`recipes.${recipe.id}.comments.${comment.id}.body`, { defaultValue: comment.body }),
      createdAt: t(`recipes.${recipe.id}.comments.${comment.id}.createdAt`, {
        defaultValue: comment.createdAt,
      }),
    }),
  );

  const allComments = [...postedComments, ...initialLocalizedComments];
  const likesCount = recipe.likesCount + (liked ? 1 : 0);
  const totalMinutes = recipe.prepMinutes + recipe.cookMinutes;

  function toggleIngredient(index: number) {
    setCheckedIngredients((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  }

  function handleCommentSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedBody = commentInput.trim();
    if (!trimmedBody) return;

    const trimmedAuthor = authorInput.trim();
    const newComment: LocalComment = {
      id: `local-${Date.now()}`,
      authorName: trimmedAuthor || t("recipe.commentDefaultAuthor"),
      body: trimmedBody,
      createdAt: t("recipe.commentJustNow"),
    };

    setPostedComments((prev) => [newComment, ...prev]);
    setCommentInput("");
  }

  return (
    <Container size="lg" py="md">
      <Stack gap="xl">
        <div>
          <Button
            variant="subtle"
            size="sm"
            leftSection={<BackArrowIcon rtl={dir === "rtl"} />}
            onClick={onBackHome}
          >
            {t("nav.backHome")}
          </Button>
        </div>

        <Paper
          shadow="sm"
          radius="lg"
          style={{ overflow: "hidden", border: "var(--bistro-card-border)" }}
        >
          <Box
            style={{
              position: "relative",
              aspectRatio: "16 / 9",
              maxHeight: "420px",
              width: "100%",
              overflow: "hidden",
              backgroundColor: "#181715",
            }}
          >
            <img
              src={recipe.imageUrl}
              alt={title}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </Box>

          <Stack gap="lg" p={{ base: "md", sm: "xl" }}>
            <Group justify="space-between" align="flex-start" gap="md" wrap="wrap">
              <Stack gap="xs" style={{ flex: 1, minWidth: "240px" }}>
                <Group gap="xs" wrap="wrap">
                  <Badge variant="light" color="honey" radius="xl" size="md">
                    {t(`cuisines.${recipe.cuisine}`)}
                  </Badge>
                  <Badge
                    variant="filled"
                    color={DIFFICULTY_COLORS[recipe.difficulty]}
                    autoContrast
                    radius="xl"
                    size="md"
                  >
                    {t(`difficulty.${recipe.difficulty}`)}
                  </Badge>
                </Group>

                <Title order={1}>{title}</Title>

                <Text size="md" c="dimmed">
                  {description}
                </Text>

                <Text size="sm" fw={500} c="dimmed">
                  {t("recipe.by", { author: recipe.authorName })}
                </Text>
              </Stack>

              <Button
                size="md"
                radius="xl"
                variant={liked ? "filled" : "default"}
                color={liked ? "honey" : undefined}
                fw={liked ? 700 : 500}
                leftSection={<HeartIcon filled={liked} />}
                aria-pressed={liked}
                aria-label={liked ? t("recipe.unlike") : t("recipe.like")}
                onClick={() => onToggleLike(recipe.id)}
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

            <SimpleGrid
              cols={{ base: 2, sm: 4 }}
              spacing="md"
              style={{
                backgroundColor: "var(--bistro-surface-elevated)",
                borderRadius: "var(--mantine-radius-md)",
                paddingBlock: "0.875rem",
                paddingInline: "1rem",
              }}
            >
              <Stack gap={2}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  {t("recipe.prep")}
                </Text>
                <Text size="sm" fw={700}>
                  {t("recipe.minutes", { count: recipe.prepMinutes })}
                </Text>
              </Stack>

              <Stack gap={2}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  {t("recipe.cook")}
                </Text>
                <Text size="sm" fw={700}>
                  {t("recipe.minutes", { count: recipe.cookMinutes })}
                </Text>
              </Stack>

              <Stack gap={2}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  {t("recipe.total")}
                </Text>
                <Text size="sm" fw={700}>
                  {t("recipe.minutes", { count: totalMinutes })}
                </Text>
              </Stack>

              <Stack gap={2}>
                <Text size="xs" c="dimmed" tt="uppercase" fw={600}>
                  {t("recipe.servingsLabel")}
                </Text>
                <Text size="sm" fw={700}>
                  {t("recipe.servings", { count: recipe.servings })}
                </Text>
              </Stack>
            </SimpleGrid>
          </Stack>
        </Paper>

        <Grid gap="xl">
          <Grid.Col span={{ base: 12, md: 5 }}>
            <Paper
              shadow="sm"
              radius="lg"
              p={{ base: "md", sm: "xl" }}
              style={{ height: "100%", border: "var(--bistro-card-border)" }}
            >
              <Stack gap="md">
                <Group justify="space-between" align="center" gap="xs" wrap="wrap">
                  <Title order={2} size="h3">
                    {t("recipe.ingredientsTitle")}
                  </Title>
                  <Badge
                    variant="light"
                    color={checkedIngredients.size === ingredients.length ? "sage" : "honey"}
                    radius="xl"
                  >
                    {t("recipe.ingredientsProgress", {
                      checked: checkedIngredients.size,
                      total: ingredients.length,
                    })}
                  </Badge>
                </Group>

                <Divider />

                <Stack gap="sm">
                  {ingredients.map((item, index) => {
                    const isChecked = checkedIngredients.has(index);
                    return (
                      <Checkbox
                        key={item}
                        checked={isChecked}
                        onChange={() => toggleIngredient(index)}
                        label={
                          <Text
                            size="sm"
                            c={isChecked ? "dimmed" : undefined}
                            style={{
                              textDecoration: isChecked ? "line-through" : "none",
                            }}
                          >
                            {item}
                          </Text>
                        }
                      />
                    );
                  })}
                </Stack>
              </Stack>
            </Paper>
          </Grid.Col>

          <Grid.Col span={{ base: 12, md: 7 }}>
            <Paper
              shadow="sm"
              radius="lg"
              p={{ base: "md", sm: "xl" }}
              style={{ height: "100%", border: "var(--bistro-card-border)" }}
            >
              <Stack gap="md">
                <Title order={2} size="h3">
                  {t("recipe.stepsTitle")}
                </Title>

                <Divider />

                <Box
                  component="ol"
                  style={{
                    listStyle: "none",
                    margin: 0,
                    paddingInlineStart: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                  }}
                >
                  {steps.map((step, index) => (
                    <Box
                      component="li"
                      key={step}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "0.875rem",
                      }}
                    >
                      <Badge
                        variant="filled"
                        color="honey"
                        autoContrast
                        circle
                        size="lg"
                        aria-label={t("recipe.stepLabel", { number: index + 1 })}
                        style={{ flexShrink: 0, marginBlockStart: "0.1rem" }}
                      >
                        {index + 1}
                      </Badge>
                      <Text size="sm" style={{ lineHeight: 1.65 }}>
                        {step}
                      </Text>
                    </Box>
                  ))}
                </Box>
              </Stack>
            </Paper>
          </Grid.Col>
        </Grid>

        <Paper
          shadow="sm"
          radius="lg"
          p={{ base: "md", sm: "xl" }}
          style={{ border: "var(--bistro-card-border)" }}
        >
          <Stack gap="lg">
            <Group justify="space-between" align="center" gap="xs" wrap="wrap">
              <Title order={2} size="h3">
                {t("recipe.commentsTitle")}
              </Title>
              <Text size="sm" c="dimmed">
                {t("recipe.commentsCount", { count: allComments.length })}
              </Text>
            </Group>

            <form onSubmit={handleCommentSubmit}>
              <Stack gap="sm">
                <TextInput
                  label={t("recipe.commentAuthorLabel")}
                  placeholder={t("recipe.commentAuthorPlaceholder")}
                  value={authorInput}
                  onChange={(event) => setAuthorInput(event.currentTarget.value)}
                  maw={320}
                />

                <Textarea
                  label={t("recipe.commentLabel")}
                  placeholder={t("recipe.commentPlaceholder")}
                  value={commentInput}
                  onChange={(event) => setCommentInput(event.currentTarget.value)}
                  minRows={3}
                  autosize
                />

                <Group justify="flex-end">
                  <Button type="submit" disabled={!commentInput.trim()}>
                    {t("recipe.commentPost")}
                  </Button>
                </Group>
              </Stack>
            </form>

            <Divider />

            <Stack gap="md">
              {allComments.map((comment) => (
                <Box
                  key={comment.id}
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "0.75rem",
                    paddingBlock: "0.75rem",
                    paddingInline: "1rem",
                    borderRadius: "var(--mantine-radius-md)",
                    backgroundColor: "var(--bistro-surface-elevated)",
                  }}
                >
                  <Box
                    aria-hidden="true"
                    style={{
                      width: "2rem",
                      height: "2rem",
                      borderRadius: "50%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      fontSize: "0.75rem",
                      fontWeight: 700,
                      backgroundColor: "var(--mantine-primary-color-light)",
                      color: "var(--mantine-primary-color-light-color)",
                    }}
                  >
                    {getInitials(comment.authorName)}
                  </Box>

                  <Stack gap={4} style={{ flex: 1 }}>
                    <Group justify="space-between" align="center" gap="xs" wrap="wrap">
                      <Text size="sm" fw={600}>
                        {comment.authorName}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {comment.createdAt}
                      </Text>
                    </Group>
                    <Text size="sm" style={{ lineHeight: 1.55 }}>
                      {comment.body}
                    </Text>
                  </Stack>
                </Box>
              ))}
            </Stack>
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
