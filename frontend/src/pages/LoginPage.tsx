import {
  Alert,
  Anchor,
  Box,
  Button,
  Card,
  Divider,
  Group,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { FortyTwoMark } from "../components/FortyTwoMark.tsx";
import { useAuth } from "../context/AuthContext.tsx";
import { useRouter } from "../router/RouterContext.tsx";
import { createLoginSchema, extractFieldErrors } from "../schemas/authSchemas.ts";
import type { LoginFormValues } from "../schemas/authSchemas.ts";
import { sanitizeInternalRedirect } from "../utils/security.ts";

const LOGIN_FIELDS = ["email", "password"] as const satisfies readonly (keyof LoginFormValues)[];

type SubmittingMode = "credentials" | "42" | null;

export function LoginPage() {
  const { t } = useTranslation();
  const { login, loginWith42 } = useAuth();
  const { searchParams, handleLinkClick } = useRouter();
  const [values, setValues] = useState<LoginFormValues>({ email: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof LoginFormValues, string>>>(
    {},
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [submittingMode, setSubmittingMode] = useState<SubmittingMode>(null);

  const isBusy = submittingMode !== null;
  const safeNext = sanitizeInternalRedirect(searchParams.get("next"));
  const showSharePrompt = safeNext === "/recipes/new";
  const registerHref =
    safeNext === "/"
      ? "/register"
      : `/register?${new URLSearchParams({ next: safeNext }).toString()}`;

  function updateField(field: keyof LoginFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError(null);
    }
  }

  function handleSafeLinkClick(event: MouseEvent<HTMLAnchorElement>, target: string) {
    if (isBusy) {
      event.preventDefault();
      return;
    }
    handleLinkClick(event, target);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const schema = createLoginSchema(t);
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error.issues, LOGIN_FIELDS));
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setSubmittingMode("credentials");
    try {
      await login(parsed.data);
    } catch {
      setFormError(t("auth.errors.loginFailed"));
    } finally {
      setSubmittingMode(null);
    }
  }

  async function handle42Login() {
    if (isBusy) return;
    setFieldErrors({});
    setFormError(null);
    setSubmittingMode("42");
    try {
      await loginWith42();
    } catch {
      setFormError(t("auth.errors.oauth42Failed"));
    } finally {
      setSubmittingMode(null);
    }
  }

  return (
    <Box
      style={{
        maxWidth: 440,
        marginInline: "auto",
        paddingInline: "1rem",
        paddingBlock: "1.5rem",
      }}
    >
      <Stack gap="md">
        <div>
          <Button
            component="a"
            href="/"
            variant="subtle"
            size="sm"
            onClick={(event) => handleSafeLinkClick(event, "/")}
          >
            {t("nav.backHome")}
          </Button>
        </div>

        <Card shadow="md" padding="xl" radius="lg">
          <Stack gap="lg">
            <Stack gap={4}>
              <Title order={1} size="h2">
                {t("auth.login.title")}
              </Title>
              <Text size="sm" c="dimmed">
                {t("auth.login.subtitle")}
              </Text>
            </Stack>

            {showSharePrompt && (
              <Alert variant="light" color="honey" radius="md">
                {t("auth.login.sharePrompt")}
              </Alert>
            )}

            {formError && (
              <Alert variant="light" color="red" radius="md" role="alert">
                {formError}
              </Alert>
            )}

            <form onSubmit={(event) => void handleSubmit(event)} noValidate>
              <Stack gap="md">
                <TextInput
                  name="email"
                  label={t("auth.fields.emailLabel")}
                  placeholder={t("auth.fields.emailPlaceholder")}
                  type="email"
                  autoComplete="email"
                  value={values.email}
                  onChange={(event) => updateField("email", event.currentTarget.value)}
                  error={fieldErrors.email}
                  disabled={isBusy}
                  required
                />

                <PasswordInput
                  name="password"
                  label={t("auth.fields.passwordLabel")}
                  placeholder={t("auth.fields.passwordPlaceholder")}
                  autoComplete="current-password"
                  value={values.password}
                  onChange={(event) => updateField("password", event.currentTarget.value)}
                  error={fieldErrors.password}
                  disabled={isBusy}
                  visibilityToggleButtonProps={{
                    "aria-label": t("auth.togglePasswordVisibility"),
                  }}
                  required
                />

                <Button
                  type="submit"
                  fullWidth
                  size="md"
                  loading={submittingMode === "credentials"}
                  disabled={isBusy && submittingMode !== "credentials"}
                >
                  {t("auth.login.submit")}
                </Button>
              </Stack>
            </form>

            <Divider label={t("auth.orDivider")} labelPosition="center" />

            <Button
              type="button"
              variant="default"
              fullWidth
              size="md"
              leftSection={<FortyTwoMark />}
              loading={submittingMode === "42"}
              disabled={isBusy && submittingMode !== "42"}
              onClick={() => void handle42Login()}
            >
              {t("auth.continueWith42")}
            </Button>

            <Group justify="center" gap={6}>
              <Text size="sm" c="dimmed">
                {t("auth.login.noAccount")}
              </Text>
              <Anchor
                href={registerHref}
                size="sm"
                fw={600}
                onClick={(event) => handleSafeLinkClick(event, registerHref)}
              >
                {t("auth.login.switchToRegister")}
              </Anchor>
            </Group>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
