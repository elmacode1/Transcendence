import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { after, test } from "node:test";
import express from "express";
import { sessionMiddleware } from "../src/config/session.ts";
import { pool } from "../src/db/client.ts";

// A tiny app with the real session settings, because no feature uses them yet.
const app = express();
app.set("trust proxy", 1);
app.use(sessionMiddleware);
app.get("/visit", (req, res) => {
  const session = req.session as typeof req.session & { visits?: number };
  session.visits = (session.visits ?? 0) + 1;
  res.json({ visits: session.visits });
});
const server = app.listen(0);
await once(server, "listening");
const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/visit`;
const behindCaddy = { "X-Forwarded-Proto": "https" };

after(async () => {
  server.close();
  await pool.end();
});

test("the session cookie is protected and remembered in PostgreSQL", async () => {
  const first = await fetch(url, { headers: behindCaddy });
  const cookie = first.headers.get("set-cookie") ?? "";
  assert.match(cookie, /^feedme\.sid=/);
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /Secure/);
  assert.match(cookie, /SameSite=Lax/);

  // The headers arrive before the session is saved; the end of the body comes after.
  await first.text();

  const value = cookie.split(";")[0] ?? "";
  const second = await fetch(url, { headers: { ...behindCaddy, Cookie: value } });
  assert.deepEqual(await second.json(), { visits: 2 });

  const sid = decodeURIComponent(value).replace("feedme.sid=s:", "").split(".")[0];
  const deleted = await pool.query("DELETE FROM session WHERE sid = $1", [sid]);
  assert.equal(deleted.rowCount, 1);
});

test("no cookie is sent over plain HTTP", async () => {
  const response = await fetch(url);
  assert.equal(response.headers.get("set-cookie"), null);
});
