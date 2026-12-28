import { healthResponseSchema } from "@feedme/shared";
import { Badge } from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { apiGet } from "../api/client.ts";

type ApiStatus = "checking" | "online" | "offline";

const STATUS_COLOR: Record<ApiStatus, string> = {
  checking: "gray",
  online: "sage",
  offline: "red",
};

const STATUS_LABEL_KEY: Record<ApiStatus, string> = {
  checking: "footer.apiChecking",
  online: "footer.apiOnline",
  offline: "footer.apiOffline",
};

export function ApiHealthBadge() {
  const { t } = useTranslation();
  const [status, setStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    const controller = new AbortController();

    apiGet<unknown>("/health", { signal: controller.signal })
      .then((json) => {
        const health = healthResponseSchema.parse(json);
        setStatus(health.status === "ok" ? "online" : "offline");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setStatus("offline");
      });

    return () => controller.abort();
  }, []);

  return (
    <Badge size="sm" variant="dot" color={STATUS_COLOR[status]}>
      {t(STATUS_LABEL_KEY[status])}
    </Badge>
  );
}
