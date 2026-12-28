import type { Request, Response } from "express";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import { query } from "../db/client.ts";

declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}

interface UserRow {
  id: number;
  email: string;
  username: string | null;
  password_hash: string | null;
  created_at: Date;
  updated_at: Date;
}

type PublicUserRow = Omit<UserRow, "password_hash">;

const emailSchema = z.string().trim().toLowerCase().pipe(z.email());

const signupSchema = z.object({
  email: emailSchema,
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
  username: z.string().trim().min(2).max(50).optional(),
});

const signinSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required").max(128),
});

function scryptAsync(password: string, salt: string, keylen: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, keylen, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
}

async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) {
    return false;
  }
  const expectedKey = Buffer.from(keyHex, "hex");
  const derivedKey = await scryptAsync(password, salt, expectedKey.length);
  if (derivedKey.length !== expectedKey.length) {
    return false;
  }
  return timingSafeEqual(derivedKey, expectedKey);
}

function regenerateAndSaveSession(req: Request, userId: number): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenError) => {
      if (regenError) {
        reject(regenError);
        return;
      }
      req.session.userId = userId;
      req.session.save((saveError) => {
        if (saveError) {
          reject(saveError);
          return;
        }
        resolve();
      });
    });
  });
}

function destroySession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.destroy((err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve();
    });
  });
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

function formatUser(row: PublicUserRow) {
  return {
    id: row.id,
    email: row.email,
    username: row.username,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function signup(req: Request, res: Response): Promise<void> {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid input",
      details: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const { email, password, username } = parsed.data;
  const passwordHash = await hashPassword(password);

  try {
    const result = await query<PublicUserRow>(
      `INSERT INTO users (email, username, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, email, username, created_at, updated_at`,
      [email, username ?? null, passwordHash],
    );

    const user = result.rows[0];
    if (!user) {
      res.status(500).json({ error: "Failed to create user" });
      return;
    }

    await regenerateAndSaveSession(req, user.id);
    res.status(201).json({ user: formatUser(user) });
  } catch (error) {
    if (isUniqueViolation(error)) {
      res.status(409).json({ error: "Email is already registered" });
      return;
    }
    throw error;
  }
}

export async function signin(req: Request, res: Response): Promise<void> {
  const parsed = signinSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: "Invalid input",
      details: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  const { email, password } = parsed.data;

  const result = await query<UserRow>(
    `SELECT id, email, username, password_hash, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email],
  );

  const user = result.rows[0];
  if (!user || !user.password_hash) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  const passwordValid = await verifyPassword(password, user.password_hash);
  if (!passwordValid) {
    res.status(401).json({ error: "Invalid email or password" });
    return;
  }

  await regenerateAndSaveSession(req, user.id);
  res.status(200).json({ user: formatUser(user) });
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
} as const;

export async function signout(req: Request, res: Response): Promise<void> {
  await destroySession(req);
  res.clearCookie("feedme.sid", COOKIE_OPTIONS);
  res.status(200).json({ message: "Signed out" });
}

export async function me(req: Request, res: Response): Promise<void> {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const result = await query<PublicUserRow>(
    `SELECT id, email, username, created_at, updated_at
     FROM users
     WHERE id = $1`,
    [userId],
  );

  const user = result.rows[0];
  if (!user) {
    await destroySession(req);
    res.clearCookie("feedme.sid", COOKIE_OPTIONS);
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  res.status(200).json({ user: formatUser(user) });
}
