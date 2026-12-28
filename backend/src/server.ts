import type { HealthResponse } from "@feedme/shared";
import connectPgSimple from "connect-pg-simple";
import express, { type ErrorRequestHandler } from "express";
import session from "express-session";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { env } from "./config/env.ts";
import { pool } from "./db/client.ts";
import { authRouter } from "./routes/auth.routes.ts";

const app = express();
const PgStore = connectPgSimple(session);

// Caddy is the one proxy in front of us. Trusting it lets Express know that the
// browser used HTTPS, which secure cookies will require.
app.set("trust proxy", 1);
app.disable("x-powered-by");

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

const sessionMiddleware = session({
  name: "feedme.sid",
  secret: env.SESSION_SECRET,
  store: new PgStore({ pool, tableName: "session" }),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
});

app.use(express.json());
app.use(sessionMiddleware);

app.use("/api/auth", authRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Not found" });
});

const errorHandler: ErrorRequestHandler = (error: unknown, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const status =
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    typeof error.status === "number"
      ? error.status
      : 500;
  const isClientError = status >= 400 && status < 500;
  if (!isClientError) {
    console.error(error);
  }
  res.status(isClientError ? status : 500).json({
    error: isClientError ? "Bad request" : "Internal server error",
  });
};
app.use(errorHandler);

// Express and Socket.IO share one HTTP server and one port.
const httpServer = createServer(app);
const io = new Server(httpServer);
io.engine.use(sessionMiddleware);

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
