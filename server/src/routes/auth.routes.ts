import { Router } from "express";
import { authController } from "@/controllers/auth.controller";
import { asyncHandler } from "@/utils/asyncHandler";

const router = Router();

router.post("/logout", asyncHandler(authController.logout));

export default router;
