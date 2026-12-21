import { Router } from "express";
import { authController } from "@/controllers/auth.controller";
import { requireAuth } from "@/middleware/require-auth";
import { asyncHandler } from "@/utils/asyncHandler";

const router = Router();

router.post("/register", asyncHandler(authController.register));
router.post("/login", asyncHandler(authController.login));
router.post("/refresh", asyncHandler(authController.refresh));
router.post("/logout", asyncHandler(authController.logout));
router.post("/forgot-password", asyncHandler(authController.forgotPassword));
router.post("/reset-password", asyncHandler(authController.resetPassword));
router.get("/me", requireAuth, asyncHandler(authController.me));

export default router;
