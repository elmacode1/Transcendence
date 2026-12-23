import { Container, Group, Stack, Title } from "@mantine/core";
import { StatusCard } from "../features/status/StatusCard.tsx";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher.tsx";

export function App() {
  return (
    <Container size="xs" py="xl">
      <Stack>
        <Group justify="space-between">
          <Title order={1}>FeedMe</Title>
          <LanguageSwitcher />
        </Group>
        <StatusCard />
      </Stack>
    </Container>
  );
}
