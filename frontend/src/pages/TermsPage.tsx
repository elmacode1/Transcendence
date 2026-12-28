import { Button, Container, Paper, Stack, Text, Title } from "@mantine/core";
import { useTranslation } from "react-i18next";

interface TermsPageProps {
  onBackHome: () => void;
}

interface LegalSection {
  heading: string;
  body: string;
}

function parseSections(value: unknown): LegalSection[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is LegalSection =>
      typeof item === "object" &&
      item !== null &&
      "heading" in item &&
      "body" in item &&
      typeof item.heading === "string" &&
      typeof item.body === "string",
  );
}

export function TermsPage({ onBackHome }: TermsPageProps) {
  const { t } = useTranslation();
  const sections = parseSections(t("terms.sections", { returnObjects: true }));

  return (
    <Container size="md" py="md">
      <Stack gap="md">
        <div>
          <Button variant="subtle" size="sm" onClick={onBackHome}>
            {t("nav.backHome")}
          </Button>
        </div>

        <Paper withBorder radius="md" p="xl">
          <Stack gap="lg">
            <Stack gap={4}>
              <Title order={1}>{t("terms.title")}</Title>
              <Text size="sm" c="dimmed">
                {t("terms.updated")}
              </Text>
            </Stack>

            <Text>{t("terms.intro")}</Text>

            {sections.map((section) => (
              <Stack key={section.heading} gap="xs">
                <Title order={2} size="h4">
                  {section.heading}
                </Title>
                <Text c="dimmed">{section.body}</Text>
              </Stack>
            ))}
          </Stack>
        </Paper>
      </Stack>
    </Container>
  );
}
