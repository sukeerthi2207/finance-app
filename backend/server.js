import http from "http";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { createApp } from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { setIo } from "./src/config/socket.js";
import { startReminderScheduler } from "./src/utils/reminderScheduler.js";

dotenv.config();

const startServer = async () => {
  const dbConnected = await connectDB();

  const app = createApp();
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      methods: ["GET", "POST"]
    }
  });

  setIo(io);
  io.on("connection", (socket) => {
    socket.emit("finance:connected", { ok: true });
  });

  const port = process.env.PORT || 4000;
  server.listen(port, () => {
    console.log(`NEC Finance Management API listening on port ${port}`);
    console.log(`WebSocket ready for real-time finance updates`);
    if (!dbConnected) {
      console.log("Demo mode: frontend will use local demo data when API calls fail.");
    }
  });

  if (dbConnected) {
    startReminderScheduler();
  }
};

startServer().catch((error) => {
  console.error(error);
  process.exit(1);
});
