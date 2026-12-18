import cors from "cors";
import express from "express";
import { env } from "@/config/env";
import { connectDatabase } from "@/config/database";
import { errorHandler } from "@/middleware/error-handler";
import cookieParser from "cookie-parser";
import authRoutes from "@/routes/auth.routes";
import roomsRoutes from "@/routes/rooms.routes";

const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomsRoutes);

app.use(errorHandler);

app.listen(env.port, async () => {
  await connectDatabase();
  console.log(`Server running on http://localhost:${env.port}`);
});
