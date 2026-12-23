import { healthResponseSchema } from "@feedme/shared";
import { useEffect, useState } from "react";
import { io } from "socket.io-client";

type Status = "checking" | "connected" | "unreachable";

// Temporary page: it only proves that the services can reach each other.
// The UI Lead replaces it with the real application.
export function ConnectionTest() {
  const [api, setApi] = useState<Status>("checking");
  const [database, setDatabase] = useState<Status>("checking");
  const [realtime, setRealtime] = useState<Status>("checking");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/health", { signal: controller.signal })
      .then((response) => response.json())
      .then((json) => {
        const health = healthResponseSchema.parse(json);
        setApi("connected");
        setDatabase(health.database === "up" ? "connected" : "unreachable");
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setApi("unreachable");
        setDatabase("unreachable");
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    // No address given: Socket.IO uses the one of the page, so it goes through Caddy.
    const socket = io({ autoConnect: false });
    socket.on("connect", () => setRealtime("connected"));
    socket.on("disconnect", () => setRealtime("unreachable"));
    socket.on("connect_error", () => setRealtime("unreachable"));

    // Delayed because StrictMode mounts twice in development: this avoids opening
    // a connection only to close it immediately.
    const timer = setTimeout(() => socket.connect(), 0);

    return () => {
      clearTimeout(timer);
      socket.off();
      socket.disconnect();
    };
  }, []);

  return (
    <main>
      <h1>FeedMe</h1>
      <p>API {api}</p>
      <p>Database {database}</p>
      <p>Real-time {realtime}</p>
    </main>
  );
}
