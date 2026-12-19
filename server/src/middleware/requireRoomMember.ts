import type { NextFunction, Request, Response } from "express";
import { roomIdSchema } from "@/schemas/room.schema";
import { roomService } from "@/services/room.service";
import type { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";
import { validate } from "@/utils/validate";

// Checks the user is in the room (and has one of the roles, if given).
// Sets res.locals.roomId and res.locals.role for the controller.
export const requireRoomMember =
  (...allowedRoles: RoomRole[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const roomId = validate(roomIdSchema, req.params.roomId);
    const role = await roomService.getRoleOrThrow(roomId, res.locals.userId);

    if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
      throw new AppError(403, "You do not have permission to do this");
    }

    res.locals.roomId = roomId;
    res.locals.role = role;
    next();
  };
