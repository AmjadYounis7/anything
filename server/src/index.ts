import { createServer } from "node:http";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import { connectDatabase } from "@/config/database";
import { env } from "@/config/env";
import { errorHandler } from "@/middleware/error-handler";
import authRoutes from "@/routes/auth.routes";
import invitationsRoutes from "@/routes/invitations.routes";
import roomsRoutes from "@/routes/rooms.routes";
import usersRoutes from "@/routes/users.routes";
import { initSocket } from "@/socket";

const app = express();

app.use(cors({ origin: env.clientUrls, credentials: true }));
app.use(express.json({ limit: "300kb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/rooms", roomsRoutes);
app.use("/api/invitations", invitationsRoutes);

app.use(errorHandler);

const server = createServer(app);
initSocket(server);

server.listen(env.port, async () => {
  await connectDatabase();
  console.log(`Server running on http://localhost:${env.port}`);
});
