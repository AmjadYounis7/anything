import type { Request, Response } from "express";
import {
  inviteSchema,
  memberRoleSchema,
  userIdSchema,
} from "@/schemas/room.schema";
import { invitationService } from "@/services/invitation.service";
import { memberService } from "@/services/member.service";
import { syncRoomMembers } from "@/socket";
import { validate } from "@/utils/validate";

export const membersController = {
  async invite(req: Request, res: Response) {
    const input = validate(inviteSchema, req.body);
    await invitationService.invite(res.locals.roomId, res.locals.userId, input);
    res.status(201).json({ message: `Invitation sent to ${input.email}` });
  },

  async changeRole(req: Request, res: Response) {
    const userId = validate(userIdSchema, req.params.userId);
    const { role } = validate(memberRoleSchema, req.body);
    await memberService.changeRole(res.locals.roomId, userId, role);
    await syncRoomMembers(res.locals.roomId);
    res.json({ message: "Role updated" });
  },

  async remove(req: Request, res: Response) {
    const userId = validate(userIdSchema, req.params.userId);
    await memberService.remove(res.locals.roomId, userId);
    await syncRoomMembers(res.locals.roomId);
    res.json({ message: "Member removed" });
  },
  async leave(_req: Request, res: Response) {
    await memberService.leave(res.locals.roomId, res.locals.userId);
    await syncRoomMembers(res.locals.roomId);
    res.json({ message: "You left the room" });
  },
};

/**
 
// Any member can leave, except the owner (a room always keeps its owner).
async leave(roomId: number, userId: number, role: RoomRole) {
  if (role === RoomRole.Owner) {
    throw new AppError(403, "The owner can't leave the room. Delete it instead.");
  }
  await roomMemberRepository.remove(roomId, userId);
},

okay but how role can be owner tho? inshort like how can the owner reach this service or endpoint?
 */
