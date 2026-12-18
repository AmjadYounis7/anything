import type { Request, Response, NextFunction } from "express";
import { roomService } from "@/services/room.service";
import type { RoomRole } from "@/types/roles";
import { AppError } from "@/utils/AppError";
import { roomIdSchema } from "@/schemas/room.schema";

export const requireRoomMember =
  (...allowedRoles: RoomRole[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const userId = res.locals.userId;
    if (!userId) throw new AppError(401, "Authentication required");

    const parsed = roomIdSchema.safeParse(req.params.roomId);
    if (!parsed.success) {
      throw new AppError(400, "Invalid room id");
    }
    const roomId = parsed.data;
    const role = await roomService.getRoleOrThrow(roomId, userId);

    if (allowedRoles.length > 0 && !allowedRoles.includes(role)) {
      throw new AppError(403, "You do not have permission to do this");
    }

    res.locals.role = role;
    next();
  };
