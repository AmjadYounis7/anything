import { Router } from "express";
import { usersController } from "@/controllers/users.controller";
import { requireAuth } from "@/middleware/require-auth";
import { asyncHandler } from "@/utils/asyncHandler";

const router = Router();

router.patch("/me", requireAuth, asyncHandler(usersController.updateMe));

export default router;
