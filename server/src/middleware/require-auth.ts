import type { RequestHandler } from "express";
import { AppError } from "@/utils/AppError";
import { verifyAccessToken } from "@/utils/tokens";

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  try {
    res.locals.userId = verifyAccessToken(token).userId;
    next();
  } catch {
    next(new AppError(401, "Please log in again."));
  }
};
