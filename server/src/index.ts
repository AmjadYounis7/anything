import cors from "cors";
import express from "express";
import { env } from "@/config/env";

const app = express();

app.use(cors({ origin: env.clientUrl }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.listen(env.port, () => {
  console.log(`Server running on http://localhost:${env.port}`);
});
