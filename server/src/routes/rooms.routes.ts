import { Router } from "express";
import { roomsController } from "@/controllers/rooms.controller";
import { requireAuth } from "@/middleware/require-auth";
import { requireRoomMember } from "@/middleware/requireRoomMember";
import { asyncHandler } from "@/utils/asyncHandler";
const router = Router();

router.use(requireAuth);

router.get("/", asyncHandler(roomsController.list));
router.get("/stats", asyncHandler(roomsController.stats));
router.post("/join", asyncHandler(roomsController.join));
router.get(
  "/:roomId",
  requireRoomMember(),
  asyncHandler(roomsController.getOne),
);

export default router;
