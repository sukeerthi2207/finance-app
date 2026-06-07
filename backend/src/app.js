import cors from "cors";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/authRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import reminderRoutes from "./routes/reminderRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_URL || "http://localhost:5173",
      credentials: true
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use("/uploads", express.static(path.resolve(__dirname, "../uploads")));

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", service: "Narayana Engineering College Finance Management System" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/finance", financeRoutes);
  app.use("/api/reminders", reminderRoutes);

  app.use(errorHandler);

  return app;
};
