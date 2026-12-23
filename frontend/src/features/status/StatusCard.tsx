import { Badge, Card, Stack } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { useConnectionStatus } from "./useConnectionStatus.ts";

const colors = { loading: "gray", up: "green", down: "red" };

export function StatusCard() {
  const { t } = useTranslation();
  const { api, database, realtime } = useConnectionStatus();

  return (
    <Card withBorder>
      <Stack align="flex-start">
        <Badge color={colors[api]}>{t(`status.api.${api}`)}</Badge>
        <Badge color={colors[database]}>{t(`status.database.${database}`)}</Badge>
        <Badge color={colors[realtime]}>{t(`status.realtime.${realtime}`)}</Badge>
      </Stack>
    </Card>
  );
}
