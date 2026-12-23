import type { ErrorCode, ErrorResponse } from "@feedme/shared";
import express, { type ErrorRequestHandler } from "express";
import { sessionMiddleware } from "./config/session.ts";
import { healthRouter } from "./modules/health/health.routes.ts";

export const app = express();

// Caddy is the one proxy in front of us. Trusting it lets Express know that the
// browser used HTTPS, which `secure` cookies require.
app.set("trust proxy", 1);
app.disable("x-powered-by");

// Before the session: health checks run every few seconds and need no user.
app.use("/api/health", healthRouter);

app.use(express.json());
app.use(sessionMiddleware);

// Feature routers go here, for example:
// app.use("/api/recipes", recipesRouter);

app.use((_req, res) => {
  const body: ErrorResponse = { error: { code: "NOT_FOUND" } };
  res.status(404).json(body);
});

// Express recognises an error handler by its four parameters.
const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  // Malformed JSON and similar client mistakes carry a 4xx status.
  const clientError = error?.status >= 400 && error?.status < 500;
  if (!clientError) console.error(error);
  const code: ErrorCode = clientError ? "BAD_REQUEST" : "INTERNAL_ERROR";
  const body: ErrorResponse = { error: { code } };
  res.status(clientError ? error.status : 500).json(body);
};
app.use(errorHandler);
