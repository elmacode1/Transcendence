import { healthResponseSchema } from "@feedme/shared";
import { Badge } from "@mantine/core";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

type ApiStatus = "checking" | "online" | "offline";

const STATUS_COLOR: Record<ApiStatus, string> = {
  checking: "gray",
  online: "teal",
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

    fetch("/api/health", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error("Health request failed");
        return response.json();
      })
      .then((json: unknown) => {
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
