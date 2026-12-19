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
};
