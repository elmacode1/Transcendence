import { createServer } from "node:http";
import { app } from "./app.ts";
import { env } from "./config/env.ts";
import { pool, prisma } from "./db/client.ts";
import { createSocketServer } from "./realtime/socket.ts";

// Express and Socket.IO share one HTTP server and one port.
const httpServer = createServer(app);
const io = createSocketServer(httpServer);

httpServer.listen(env.PORT, () => {
  console.log(`Backend listening on port ${env.PORT} (${env.NODE_ENV})`);
});

// Docker sends SIGTERM on `make down`: finish cleanly instead of being killed.
async function shutdown() {
  await io.close(); // also closes the HTTP server
  await prisma.$disconnect();
  await pool.end();
  process.exit(0);
}
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
