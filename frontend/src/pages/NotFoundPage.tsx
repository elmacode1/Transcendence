import { Badge, Box, Button, Card, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useRouter } from "../router/RouterContext.tsx";

function EmptyPlateIcon() {
  return (
    <svg
      width="44"
      height="44"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 16h18" />
      <path d="M5 16a7 7 0 0 1 14 0" />
      <path d="M12 6v3" />
      <path d="M10 6h4" />
      <path d="M4 19h16" />
    </svg>
  );
}

export function NotFoundPage() {
  const { t } = useTranslation();
  const { handleLinkClick } = useRouter();

  return (
    <Box
      style={{
        maxWidth: 480,
        marginInline: "auto",
        paddingInline: "1rem",
        paddingBlock: "3rem",
      }}
    >
      <Card shadow="md" padding="xl" radius="lg">
        <Stack align="center" gap="md" ta="center">
          <Box
            style={{
              width: 72,
              height: 72,
              borderRadius: "9999px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "var(--bistro-surface-elevated)",
              color: "var(--mantine-primary-color-filled)",
            }}
          >
            <EmptyPlateIcon />
          </Box>

          <Badge variant="light" color="honey" size="lg" radius="xl">
            {t("notFound.badge")}
          </Badge>

          <Stack gap={6}>
            <Title order={1} size="h2">
              {t("notFound.title")}
            </Title>
            <Text size="sm" c="dimmed">
              {t("notFound.description")}
            </Text>
          </Stack>

          <Button
            component="a"
            href="/"
            size="md"
            mt="xs"
            onClick={(event) => handleLinkClick(event, "/")}
          >
            {t("nav.backHome")}
          </Button>
        </Stack>
      </Card>
    </Box>
  );
}
