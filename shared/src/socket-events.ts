// Socket.IO event names and payloads, typed once for both sides.
export interface ClientToServerEvents {
  "connection:check": (reply: (answer: "ok") => void) => void;
}

// Empty for now: the realtime features will add their events here.
export type ServerToClientEvents = Record<never, never>;
