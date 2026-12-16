import type { ErrorRequestHandler } from "express";
import { HttpError } from "@/lib/http-error";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message, errors: err.errors });
    return;
  }

  // Malformed JSON body sent by the client
  if (err instanceof SyntaxError && "body" in err) {
    res.status(400).json({ message: "Request body must be valid JSON." });
    return;
  }

  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
};
