import {
  type ClientToServerEvents,
  healthResponseSchema,
  type ServerToClientEvents,
} from "@feedme/shared";
import { useEffect, useState } from "react";
import { io, type Socket } from "socket.io-client";

export type Status = "loading" | "up" | "down";

// Temporary: proves that the infrastructure works. Remove it with StatusCard
// once the real pages exist.
export function useConnectionStatus() {
  const [api, setApi] = useState<Status>("loading");
  const [database, setDatabase] = useState<Status>("loading");
  const [realtime, setRealtime] = useState<Status>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function checkApi() {
      try {
        const response = await fetch("/api/health", { signal: controller.signal });
        const health = healthResponseSchema.parse(await response.json());
        setApi("up");
        setDatabase(health.database);
      } catch {
        if (controller.signal.aborted) return;
        setApi("down");
        setDatabase("down");
      }
    }
    void checkApi();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    // No URL: Socket.IO uses the address of the page, so it goes through Caddy.
    const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io({
      autoConnect: false,
    });
    socket.on("connect", () => {
      socket.emit("connection:check", (answer) => setRealtime(answer === "ok" ? "up" : "down"));
    });
    socket.on("disconnect", () => setRealtime("down"));
    socket.on("connect_error", () => setRealtime("down"));

    // Delayed so that StrictMode's mount/unmount/mount in development does not
    // open a socket only to close it immediately.
    const timer = setTimeout(() => socket.connect(), 0);

    return () => {
      clearTimeout(timer);
      socket.off();
      socket.disconnect();
    };
  }, []);

  return { api, database, realtime };
}
