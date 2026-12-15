import cors from "cors";
import express from "express";
import { env } from "@/config/env";
import { connectDatabase } from "@/config/database";
const app = express();

app.use(cors({ origin: env.clientUrl }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(env.port, async () => {
  await connectDatabase();
  console.log(`Server running on http://localhost:${env.port}`);
});
