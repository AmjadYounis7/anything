import type { Request, Response } from "express";
import { invitationTokenSchema } from "@/schemas/room.schema";
import { invitationService } from "@/services/invitation.service";
import { notifyRoom } from "@/socket";
import { validate } from "@/utils/validate";

export const invitationsController = {
  async listMine(_req: Request, res: Response) {
    const invitations = await invitationService.listMine(res.locals.userId);
    res.json({ invitations });
  },

  async accept(req: Request, res: Response) {
    const token = validate(invitationTokenSchema, req.params.token);
    const result = await invitationService.accept(res.locals.userId, token);
    notifyRoom(result.roomId, "members:changed");
    res.status(201).json(result);
  },

  async decline(req: Request, res: Response) {
    const token = validate(invitationTokenSchema, req.params.token);
    await invitationService.decline(res.locals.userId, token);
    res.json({ message: "Invitation declined" });
  },
};
