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
import type { FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { FortyTwoMark } from "../components/FortyTwoMark.tsx";
import { useAuth } from "../context/AuthContext.tsx";
import { createRegisterSchema, extractFieldErrors } from "../schemas/authSchemas.ts";
import type { RegisterFormValues } from "../schemas/authSchemas.ts";

interface RegisterPageProps {
  onSuccess: () => void;
  onSwitchToLogin: () => void;
  onBackHome: () => void;
}

const REGISTER_FIELDS = [
  "username",
  "email",
  "password",
  "confirmPassword",
] as const satisfies readonly (keyof RegisterFormValues)[];

type SubmittingMode = "credentials" | "42" | null;
type RegisterFieldErrors = Partial<Record<keyof RegisterFormValues, string>>;

export function RegisterPage({ onSuccess, onSwitchToLogin, onBackHome }: RegisterPageProps) {
  const { t } = useTranslation();
  const { register, loginWith42 } = useAuth();
  const [values, setValues] = useState<RegisterFormValues>({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [fieldErrors, setFieldErrors] = useState<RegisterFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submittingMode, setSubmittingMode] = useState<SubmittingMode>(null);

  const isBusy = submittingMode !== null;

  function updateField(field: keyof RegisterFormValues, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError(null);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isBusy) return;

    const schema = createRegisterSchema(t);
    const parsed = schema.safeParse(values);
    if (!parsed.success) {
      setFieldErrors(extractFieldErrors(parsed.error.issues, REGISTER_FIELDS));
      return;
    }

    setFieldErrors({});
    setFormError(null);
    setSubmittingMode("credentials");
    try {
      await register({
        username: parsed.data.username,
        email: parsed.data.email,
        password: parsed.data.password,
      });
      onSuccess();
    } catch {
      setFormError(t("auth.errors.registerFailed"));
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
      onSuccess();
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
          <Button variant="subtle" size="sm" onClick={onBackHome} disabled={isBusy}>
            {t("nav.backHome")}
          </Button>
        </div>

        <Card shadow="md" padding="xl" radius="lg">
          <Stack gap="lg">
            <Stack gap={4}>
              <Title order={1} size="h2">
                {t("auth.register.title")}
              </Title>
              <Text size="sm" c="dimmed">
                {t("auth.register.subtitle")}
              </Text>
            </Stack>

            {formError && (
              <Alert variant="light" color="red" radius="md" role="alert">
                {formError}
              </Alert>
            )}

            <form onSubmit={(event) => void handleSubmit(event)} noValidate>
              <Stack gap="md">
                <TextInput
                  label={t("auth.fields.usernameLabel")}
                  placeholder={t("auth.fields.usernamePlaceholder")}
                  autoComplete="username"
                  value={values.username}
                  onChange={(event) => updateField("username", event.currentTarget.value)}
                  error={fieldErrors.username}
                  disabled={isBusy}
                  required
                />

                <TextInput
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
                  label={t("auth.fields.passwordLabel")}
                  placeholder={t("auth.fields.passwordPlaceholder")}
                  description={t("auth.fields.passwordHint")}
                  autoComplete="new-password"
                  value={values.password}
                  onChange={(event) => updateField("password", event.currentTarget.value)}
                  error={fieldErrors.password}
                  disabled={isBusy}
                  visibilityToggleButtonProps={{
                    "aria-label": t("auth.togglePasswordVisibility"),
                  }}
                  required
                />

                <PasswordInput
                  label={t("auth.fields.confirmPasswordLabel")}
                  placeholder={t("auth.fields.confirmPasswordPlaceholder")}
                  autoComplete="new-password"
                  value={values.confirmPassword}
                  onChange={(event) => updateField("confirmPassword", event.currentTarget.value)}
                  error={fieldErrors.confirmPassword}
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
                  {t("auth.register.submit")}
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
                {t("auth.register.hasAccount")}
              </Text>
              <Anchor
                component="button"
                type="button"
                size="sm"
                fw={600}
                onClick={onSwitchToLogin}
                disabled={isBusy}
              >
                {t("auth.register.switchToLogin")}
              </Anchor>
            </Group>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
