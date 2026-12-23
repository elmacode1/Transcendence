import type { ClientToServerEvents, ServerToClientEvents } from "@feedme/shared";
import type { Server as HttpServer } from "node:http";
import { Server } from "socket.io";
import { sessionMiddleware } from "../config/session.ts";

export function createSocketServer(httpServer: HttpServer) {
  const io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer);

  // Makes `socket.request.session` available to the realtime features.
  io.engine.use(sessionMiddleware);

  io.on("connection", (socket) => {
    socket.on("connection:check", (reply) => reply("ok"));
  });

  return io;
}
