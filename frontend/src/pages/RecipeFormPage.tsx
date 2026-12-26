import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Divider,
  Group,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
  useDirection,
} from "@mantine/core";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext.tsx";
import { useRecipes } from "../context/RecipesContext.tsx";
import { CUISINES, DIFFICULTIES, resolveRecipeContent } from "../data/mockRecipes.ts";
import type { Cuisine, Difficulty, Recipe } from "../data/mockRecipes.ts";
import { extractFieldErrors } from "../schemas/authSchemas.ts";
import { createRecipeSchema, validatePhotoFile } from "../schemas/recipeSchemas.ts";
import type { RecipeFormOutput } from "../schemas/recipeSchemas.ts";
import { downscaleImageToDataUrl } from "../utils/imageUpload.ts";

interface RecipeFormPageProps {
  mode: "create" | "edit";
  initialRecipe?: Recipe;
  onSaved: (recipeId: string) => void;
  onCancel: () => void;
}

interface TextRow {
  id: string;
  value: string;
}

type RecipeFieldKey = keyof RecipeFormOutput;
type RecipeFieldErrors = Partial<Record<RecipeFieldKey, string>>;

const RECIPE_FIELDS = [
  "title",
  "description",
  "cuisine",
  "difficulty",
  "prepMinutes",
  "cookMinutes",
  "servings",
  "ingredients",
  "steps",
] as const satisfies readonly RecipeFieldKey[];

const MAX_LIST_ITEMS = 30;

let rowCounter = 0;

function makeRow(value = ""): TextRow {
  rowCounter += 1;
  return { id: `row_${rowCounter}`, value };
}

function isCuisine(value: string): value is Cuisine {
  return CUISINES.some((item) => item === value);
}

function isDifficulty(value: string): value is Difficulty {
  return DIFFICULTIES.some((item) => item === value);
}

function toNumericInput(value: number | string): number {
  if (typeof value === "number") return value;
  const trimmed = value.trim();
  if (trimmed.length === 0) return Number.NaN;
  return Number(trimmed);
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

function UploadIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" x2="12" y1="3" y2="15" />
    </svg>
  );
}

function TrashIcon() {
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
      <path d="M3 6h18" />
      <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

export function RecipeFormPage({ mode, initialRecipe, onSaved, onCancel }: RecipeFormPageProps) {
  const { t } = useTranslation();
  const { dir } = useDirection();
  const { user } = useAuth();
  const { createRecipe, updateRecipe } = useRecipes();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initialContent = initialRecipe ? resolveRecipeContent(initialRecipe, t) : null;

  const [title, setTitle] = useState(() => initialContent?.title ?? "");
  const [description, setDescription] = useState(() => initialContent?.description ?? "");
  const [cuisine, setCuisine] = useState<Cuisine>(() => initialRecipe?.cuisine ?? "moroccan");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    () => initialRecipe?.difficulty ?? "easy",
  );
  const [prepMinutes, setPrepMinutes] = useState<number | string>(
    () => initialRecipe?.prepMinutes ?? 15,
  );
  const [cookMinutes, setCookMinutes] = useState<number | string>(
    () => initialRecipe?.cookMinutes ?? 25,
  );
  const [servings, setServings] = useState<number | string>(() => initialRecipe?.servings ?? 4);
  const [imageUrl, setImageUrl] = useState<string | null>(() => initialRecipe?.imageUrl ?? null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [ingredients, setIngredients] = useState<readonly TextRow[]>(() =>
    initialContent && initialContent.ingredients.length > 0
      ? initialContent.ingredients.map((item) => makeRow(item))
      : [makeRow(""), makeRow("")],
  );
  const [steps, setSteps] = useState<readonly TextRow[]>(() =>
    initialContent && initialContent.steps.length > 0
      ? initialContent.steps.map((item) => makeRow(item))
      : [makeRow(""), makeRow("")],
  );
  const [fieldErrors, setFieldErrors] = useState<RecipeFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  const cuisineOptions = CUISINES.map((item) => ({
    value: item,
    label: t(`cuisines.${item}`),
  }));

  const difficultyOptions = DIFFICULTIES.map((item) => ({
    value: item,
    label: t(`difficulty.${item}`),
  }));

  function clearFieldError(field: RecipeFieldKey) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError(null);
    }
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const validationError = validatePhotoFile(file, t);
    if (validationError) {
      setPhotoError(validationError);
      return;
    }

    setPhotoError(null);
    setIsProcessingPhoto(true);
    try {
      const optimizedDataUrl = await downscaleImageToDataUrl(file, 960, 0.8);
      setImageUrl(optimizedDataUrl);
    } catch {
      setPhotoError(t("recipeForm.validation.photoReadFailed"));
    } finally {
      setIsProcessingPhoto(false);
    }
  }

  function handleRemovePhoto() {
    setImageUrl(null);
    setPhotoError(null);
  }

  function handleIngredientChange(rowId: string, nextValue: string) {
    setIngredients((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, value: nextValue } : row)),
    );
    clearFieldError("ingredients");
  }

  function handleAddIngredient() {
    if (ingredients.length >= MAX_LIST_ITEMS) return;
    setIngredients((prev) => [...prev, makeRow("")]);
  }

  function handleRemoveIngredient(rowId: string) {
    if (ingredients.length <= 1) return;
    setIngredients((prev) => prev.filter((row) => row.id !== rowId));
    clearFieldError("ingredients");
  }

  function handleStepChange(rowId: string, nextValue: string) {
    setSteps((prev) => prev.map((row) => (row.id === rowId ? { ...row, value: nextValue } : row)));
    clearFieldError("steps");
  }

  function handleAddStep() {
    if (steps.length >= MAX_LIST_ITEMS) return;
    setSteps((prev) => [...prev, makeRow("")]);
  }

  function handleRemoveStep(rowId: string) {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((row) => row.id !== rowId));
    clearFieldError("steps");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isProcessingPhoto) return;

    const schema = createRecipeSchema(t);
    const parsed = schema.safeParse({
      title,
      description,
      cuisine,
      difficulty,
      prepMinutes: toNumericInput(prepMinutes),
      cookMinutes: toNumericInput(cookMinutes),
      servings: toNumericInput(servings),
      ingredients: ingredients.map((row) => row.value),
      steps: steps.map((row) => row.value),
    });

    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error.issues, RECIPE_FIELDS));
      return;
    }

    setFieldErrors({});
    setFormError(null);

    if (mode === "edit" && initialRecipe) {
      if (!user || initialRecipe.authorId !== user.id) {
        setFormError(t("recipeForm.errors.unauthorized"));
        return;
      }
      const updated = updateRecipe(initialRecipe.id, {
        ...parsed.data,
        imageUrl,
      });
      if (!updated) {
        setFormError(t("recipeForm.errors.saveFailed"));
        return;
      }
      onSaved(updated.id);
      return;
    }

    if (!user) {
      setFormError(t("recipeForm.errors.unauthorized"));
      return;
    }

    const created = createRecipe(
      {
        ...parsed.data,
        imageUrl,
      },
      { id: user.id, displayName: user.displayName },
    );
    onSaved(created.id);
  }

  return (
    <Box
      style={{
        maxWidth: 760,
        marginInline: "auto",
        paddingInline: "1rem",
        paddingBlock: "1.25rem",
      }}
    >
      <Stack gap="md">
        <div>
          <Button
            variant="subtle"
            size="sm"
            leftSection={<BackArrowIcon rtl={dir === "rtl"} />}
            onClick={onCancel}
          >
            {mode === "edit" ? t("recipeForm.backToRecipe") : t("nav.backHome")}
          </Button>
        </div>

        <Card shadow="md" p={{ base: "md", sm: "xl" }} radius="lg">
          <Stack gap="lg">
            <Stack gap={4}>
              <Title order={1} size="h2">
                {mode === "edit" ? t("recipeForm.editTitle") : t("recipeForm.createTitle")}
              </Title>
              <Text size="sm" c="dimmed">
                {mode === "edit" ? t("recipeForm.editSubtitle") : t("recipeForm.createSubtitle")}
              </Text>
            </Stack>

            {formError && (
              <Alert variant="light" color="red" radius="md" role="alert">
                {formError}
              </Alert>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <Stack gap="lg">
                <Stack gap="xs">
                  <Text size="sm" fw={600}>
                    {t("recipeForm.photoLabel")}
                  </Text>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => void handlePhotoChange(event)}
                    style={{ display: "none" }}
                    aria-label={t("recipeForm.photoLabel")}
                  />

                  {imageUrl ? (
                    <Stack gap="xs">
                      <Box
                        style={{
                          position: "relative",
                          aspectRatio: "16 / 10",
                          width: "100%",
                          borderRadius: "var(--mantine-radius-md)",
                          overflow: "hidden",
                          border: "var(--bistro-card-border)",
                          backgroundColor: "#181715",
                        }}
                      >
                        <img
                          src={imageUrl}
                          alt={title.trim() || t("recipeForm.photoPreviewAlt")}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                          }}
                        />
                      </Box>

                      <Group gap="xs" wrap="wrap">
                        <Button
                          type="button"
                          variant="default"
                          size="xs"
                          leftSection={<UploadIcon />}
                          loading={isProcessingPhoto}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {t("recipeForm.replacePhoto")}
                        </Button>
                        <Button
                          type="button"
                          variant="subtle"
                          color="red"
                          size="xs"
                          disabled={isProcessingPhoto}
                          onClick={handleRemovePhoto}
                        >
                          {t("recipeForm.removePhoto")}
                        </Button>
                      </Group>
                    </Stack>
                  ) : (
                    <Box
                      style={{
                        borderRadius: "var(--mantine-radius-md)",
                        border: "1px dashed var(--bistro-input-border)",
                        backgroundColor: "var(--bistro-surface-elevated)",
                        paddingBlock: "1.5rem",
                        paddingInline: "1.25rem",
                        textAlign: "center",
                      }}
                    >
                      <Stack align="center" gap="xs">
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          leftSection={<UploadIcon />}
                          loading={isProcessingPhoto}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          {t("recipeForm.uploadPhoto")}
                        </Button>
                        <Text size="xs" c="dimmed">
                          {t("recipeForm.photoHint")}
                        </Text>
                      </Stack>
                    </Box>
                  )}

                  {photoError && (
                    <Text size="xs" c="red" role="alert">
                      {photoError}
                    </Text>
                  )}
                </Stack>

                <Divider />

                <Stack gap="md">
                  <TextInput
                    label={t("recipeForm.fields.titleLabel")}
                    placeholder={t("recipeForm.fields.titlePlaceholder")}
                    value={title}
                    onChange={(event) => {
                      setTitle(event.currentTarget.value);
                      clearFieldError("title");
                    }}
                    error={fieldErrors.title}
                    required
                  />

                  <Textarea
                    label={t("recipeForm.fields.descriptionLabel")}
                    placeholder={t("recipeForm.fields.descriptionPlaceholder")}
                    value={description}
                    onChange={(event) => {
                      setDescription(event.currentTarget.value);
                      clearFieldError("description");
                    }}
                    error={fieldErrors.description}
                    minRows={3}
                    autosize
                    required
                  />

                  <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                    <Select
                      label={t("recipeForm.fields.cuisineLabel")}
                      data={cuisineOptions}
                      value={cuisine}
                      allowDeselect={false}
                      onChange={(value) => {
                        if (value && isCuisine(value)) {
                          setCuisine(value);
                          clearFieldError("cuisine");
                        }
                      }}
                      error={fieldErrors.cuisine}
                      required
                    />

                    <Select
                      label={t("recipeForm.fields.difficultyLabel")}
                      data={difficultyOptions}
                      value={difficulty}
                      allowDeselect={false}
                      onChange={(value) => {
                        if (value && isDifficulty(value)) {
                          setDifficulty(value);
                          clearFieldError("difficulty");
                        }
                      }}
                      error={fieldErrors.difficulty}
                      required
                    />
                  </SimpleGrid>

                  <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="md">
                    <NumberInput
                      label={t("recipeForm.fields.prepLabel")}
                      value={prepMinutes}
                      min={1}
                      max={600}
                      allowDecimal={false}
                      onChange={(value) => {
                        setPrepMinutes(value);
                        clearFieldError("prepMinutes");
                      }}
                      error={fieldErrors.prepMinutes}
                      required
                    />

                    <NumberInput
                      label={t("recipeForm.fields.cookLabel")}
                      value={cookMinutes}
                      min={0}
                      max={1440}
                      allowDecimal={false}
                      onChange={(value) => {
                        setCookMinutes(value);
                        clearFieldError("cookMinutes");
                      }}
                      error={fieldErrors.cookMinutes}
                      required
                    />

                    <NumberInput
                      label={t("recipeForm.fields.servingsLabel")}
                      value={servings}
                      min={1}
                      max={50}
                      allowDecimal={false}
                      onChange={(value) => {
                        setServings(value);
                        clearFieldError("servings");
                      }}
                      error={fieldErrors.servings}
                      required
                    />
                  </SimpleGrid>
                </Stack>

                <Divider />

                <Stack gap="sm">
                  <Group justify="space-between" align="center" gap="xs" wrap="wrap">
                    <Group gap="xs" align="center">
                      <Title order={2} size="h4">
                        {t("recipe.ingredientsTitle")}
                      </Title>
                      <Badge variant="light" color="honey" radius="xl">
                        {ingredients.length}
                      </Badge>
                    </Group>

                    <Button
                      type="button"
                      variant="light"
                      size="xs"
                      leftSection={<PlusIcon />}
                      disabled={ingredients.length >= MAX_LIST_ITEMS}
                      onClick={handleAddIngredient}
                    >
                      {t("recipeForm.addIngredient")}
                    </Button>
                  </Group>

                  <Stack gap="xs">
                    {ingredients.map((row, index) => (
                      <Group key={row.id} gap="xs" align="center" wrap="nowrap">
                        <TextInput
                          style={{ flex: 1 }}
                          value={row.value}
                          placeholder={t("recipeForm.fields.ingredientPlaceholder", {
                            number: index + 1,
                          })}
                          aria-label={t("recipeForm.fields.ingredientAriaLabel", {
                            number: index + 1,
                          })}
                          onChange={(event) =>
                            handleIngredientChange(row.id, event.currentTarget.value)
                          }
                        />
                        <ActionIcon
                          type="button"
                          variant="subtle"
                          color="red"
                          size="lg"
                          radius="md"
                          disabled={ingredients.length <= 1}
                          aria-label={t("recipeForm.removeIngredient", { number: index + 1 })}
                          onClick={() => handleRemoveIngredient(row.id)}
                        >
                          <TrashIcon />
                        </ActionIcon>
                      </Group>
                    ))}
                  </Stack>

                  {fieldErrors.ingredients && (
                    <Text size="xs" c="red" role="alert">
                      {fieldErrors.ingredients}
                    </Text>
                  )}
                </Stack>

                <Divider />

                <Stack gap="sm">
                  <Group justify="space-between" align="center" gap="xs" wrap="wrap">
                    <Group gap="xs" align="center">
                      <Title order={2} size="h4">
                        {t("recipe.stepsTitle")}
                      </Title>
                      <Badge variant="light" color="honey" radius="xl">
                        {steps.length}
                      </Badge>
                    </Group>

                    <Button
                      type="button"
                      variant="light"
                      size="xs"
                      leftSection={<PlusIcon />}
                      disabled={steps.length >= MAX_LIST_ITEMS}
                      onClick={handleAddStep}
                    >
                      {t("recipeForm.addStep")}
                    </Button>
                  </Group>

                  <Stack gap="sm">
                    {steps.map((row, index) => (
                      <Group key={row.id} gap="xs" align="flex-start" wrap="nowrap">
                        <Badge
                          variant="filled"
                          color="honey"
                          autoContrast
                          circle
                          size="lg"
                          style={{ flexShrink: 0, marginBlockStart: "0.35rem" }}
                        >
                          {index + 1}
                        </Badge>
                        <Textarea
                          style={{ flex: 1 }}
                          value={row.value}
                          placeholder={t("recipeForm.fields.stepPlaceholder", {
                            number: index + 1,
                          })}
                          aria-label={t("recipeForm.fields.stepAriaLabel", {
                            number: index + 1,
                          })}
                          minRows={2}
                          autosize
                          onChange={(event) => handleStepChange(row.id, event.currentTarget.value)}
                        />
                        <ActionIcon
                          type="button"
                          variant="subtle"
                          color="red"
                          size="lg"
                          radius="md"
                          style={{ marginBlockStart: "0.2rem" }}
                          disabled={steps.length <= 1}
                          aria-label={t("recipeForm.removeStep", { number: index + 1 })}
                          onClick={() => handleRemoveStep(row.id)}
                        >
                          <TrashIcon />
                        </ActionIcon>
                      </Group>
                    ))}
                  </Stack>

                  {fieldErrors.steps && (
                    <Text size="xs" c="red" role="alert">
                      {fieldErrors.steps}
                    </Text>
                  )}
                </Stack>

                <Divider />

                <Group justify="flex-end" gap="sm" wrap="wrap">
                  <Button type="button" variant="default" onClick={onCancel}>
                    {t("recipeForm.cancel")}
                  </Button>
                  <Button type="submit" disabled={isProcessingPhoto}>
                    {mode === "edit" ? t("recipeForm.submitEdit") : t("recipeForm.submitCreate")}
                  </Button>
                </Group>
              </Stack>
            </form>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
