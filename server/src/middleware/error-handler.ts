import type { ErrorRequestHandler } from "express";
import { AppError } from "@/utils/AppError";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ message: "Request body must be valid JSON." });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  if (err?.code === "23505") {
    res.status(409).json({ message: "Already exists" });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong" });
};
