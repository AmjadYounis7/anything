import { Router } from "express";
import { authController } from "@/controllers/auth.controller";
import { asyncHandler } from "@/utils/asyncHandler";
const router = Router();

router.post("/register", asyncHandler(authController.register));
router.post("/login", asyncHandler(authController.login));
router.post("/logout", asyncHandler(authController.logout));

export default router;
