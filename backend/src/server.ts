import type { HealthResponse } from "@feedme/shared";
import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { env } from "./config/env.ts";
import { pool } from "./db/client.ts";

const app = express();

// Caddy is the one proxy in front of us. Trusting it lets Express know that the
// browser used HTTPS, which secure cookies will require.
app.set("trust proxy", 1);

// Used by Docker's health check and by the connection test page.
app.get("/api/health", async (_req, res) => {
  let body: HealthResponse;
  try {
    await pool.query("SELECT 1");
    body = { status: "ok", database: "up" };
  } catch (error) {
    console.error("Health check: database unreachable:", error);
    body = { status: "error", database: "down" };
  }
  res.status(body.status === "ok" ? 200 : 503).json(body);
});

// Express and Socket.IO share one HTTP server and one port.
const httpServer = createServer(app);
const io = new Server(httpServer);

httpServer.listen(env.PORT, () => {
  console.log(`Backend listening on port ${env.PORT} (${env.NODE_ENV})`);
});

// Docker sends SIGTERM on `make down`: finish cleanly instead of being killed.
async function shutdown() {
  await io.close(); // also closes the HTTP server
  await pool.end();
  process.exit(0);
}
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
