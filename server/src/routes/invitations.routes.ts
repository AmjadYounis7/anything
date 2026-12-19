import { Router } from "express";
import { invitationsController } from "@/controllers/invitations.controller";
import { requireAuth } from "@/middleware/require-auth";
import { asyncHandler } from "@/utils/asyncHandler";

const router = Router();

router.use(requireAuth);

router.get("/", asyncHandler(invitationsController.listMine));
router.post("/:token/accept", asyncHandler(invitationsController.accept));
router.post("/:token/decline", asyncHandler(invitationsController.decline));

export default router;
