import { Router } from "express";
import { commentsController } from "@/controllers/comments.controller";
import { codeRunController } from "@/controllers/code-run.controller";
import { membersController } from "@/controllers/members.controller";
import { messagesController } from "@/controllers/messages.controller";
import { roomsController } from "@/controllers/rooms.controller";
import { requireAuth } from "@/middleware/require-auth";
import { requireRoomMember } from "@/middleware/requireRoomMember";
import { RoomRole, WRITER_ROLES } from "@/types/roles";
import { asyncHandler } from "@/utils/asyncHandler";

const router = Router();
const anyMember = requireRoomMember();
const ownerOnly = requireRoomMember(RoomRole.Owner);
const writers = requireRoomMember(...WRITER_ROLES);

router.use(requireAuth);

router.get("/", asyncHandler(roomsController.list));
router.post("/", asyncHandler(roomsController.create));
router.get("/stats", asyncHandler(roomsController.stats));
router.get("/public", asyncHandler(roomsController.listPublic));

router.get("/:roomId", anyMember, asyncHandler(roomsController.getOne));
// Running code is for people who can edit it, not for guests.
router.post("/:roomId/run", writers, asyncHandler(codeRunController.run));
router.put("/:roomId", ownerOnly, asyncHandler(roomsController.update));
router.delete("/:roomId", ownerOnly, asyncHandler(roomsController.remove));
router.post("/:roomId/join", asyncHandler(roomsController.joinPublic));

router.post(
  "/:roomId/invitations",
  ownerOnly,
  asyncHandler(membersController.invite),
);
router.patch(
  "/:roomId/members/:userId",
  ownerOnly,
  asyncHandler(membersController.changeRole),
);
router.delete(
  "/:roomId/members/:userId",
  ownerOnly,
  asyncHandler(membersController.remove),
);

router.post("/:roomId/leave", anyMember, membersController.leave);

router.get(
  "/:roomId/messages",
  anyMember,
  asyncHandler(messagesController.list),
);

router.get(
  "/:roomId/comments",
  anyMember,
  asyncHandler(commentsController.list),
);
router.post("/:roomId/comments", writers, asyncHandler(commentsController.add));
router.delete(
  "/:roomId/comments/:commentId",
  writers,
  asyncHandler(commentsController.remove),
);

export default router;
