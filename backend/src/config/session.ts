import connectPgSimple from "connect-pg-simple";
import session from "express-session";
import { pool } from "../db/client.ts";
import { env } from "./env.ts";

const PgStore = connectPgSimple(session);

// Used by both Express and Socket.IO, so they recognise the same logged-in user.
export const sessionMiddleware = session({
  name: "feedme.sid",
  secret: env.SESSION_SECRET,
  store: new PgStore({ pool, tableName: "session" }),
  resave: false,
  // No cookie and no database row until something is stored in the session.
  saveUninitialized: false,
  cookie: {
    httpOnly: true, // JavaScript in the page cannot read it
    secure: true, // sent over HTTPS only
    sameSite: "lax", // not sent with cross-site POST requests
    maxAge: 7 * 24 * 60 * 60 * 1000,
  },
});
