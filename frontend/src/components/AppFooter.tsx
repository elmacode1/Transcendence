import { Anchor, Box, Container, Group, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useRouter } from "../router/RouterContext.tsx";
import { ApiHealthBadge } from "./ApiHealthBadge.tsx";

export function AppFooter() {
  const { t } = useTranslation();
  const { route, handleLinkClick } = useRouter();

  return (
    <Box
      component="footer"
      style={{
        backgroundColor: "var(--bistro-surface)",
        borderBlockStart: "var(--bistro-header-border)",
        paddingBlock: "0.875rem",
      }}
    >
      <Container
        size="lg"
        px={{ base: "xs", sm: "md" }}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <Text size="xs" c="dimmed">
          {t("footer.copyright", { year: 2026 })}
        </Text>

        <Group gap="md" wrap="wrap">
          <Anchor
            href="/privacy"
            size="xs"
            c={route.name === "privacy" ? "honey" : "dimmed"}
            fw={route.name === "privacy" ? 600 : 400}
            onClick={(event) => handleLinkClick(event, "/privacy")}
          >
            {t("nav.privacy")}
          </Anchor>
          <Anchor
            href="/terms"
            size="xs"
            c={route.name === "terms" ? "honey" : "dimmed"}
            fw={route.name === "terms" ? 600 : 400}
            onClick={(event) => handleLinkClick(event, "/terms")}
          >
            {t("nav.terms")}
          </Anchor>
          <ApiHealthBadge />
        </Group>
      </Container>
    </Box>
  );
}
