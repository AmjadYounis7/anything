import cors from "cors";
import express from "express";
import { env } from "@/config/env";
import { connectDatabase } from "@/config/database";
import { errorHandler } from "@/middleware/error-handler";
import authRoutes from "@/routes/auth.routes";
import cookieParser from "cookie-parser";

const app = express();

app.use(cors({ origin: env.clientUrl }));
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);

app.use(errorHandler);

app.listen(env.port, async () => {
  await connectDatabase();
  console.log(`Server running on http://localhost:${env.port}`);
});
