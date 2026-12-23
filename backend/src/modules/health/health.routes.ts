import type { HealthResponse } from "@feedme/shared";
import { Router } from "express";
import { prisma } from "../../db/client.ts";

export const healthRouter = Router();

healthRouter.get("/", async (_req, res) => {
  let body: HealthResponse;
  try {
    await prisma.$queryRaw`SELECT 1`;
    body = { status: "ok", database: "up" };
  } catch (error) {
    console.error("Health check: database unreachable:", error);
    body = { status: "error", database: "down" };
  }
  res.status(body.status === "ok" ? 200 : 503).json(body);
});
