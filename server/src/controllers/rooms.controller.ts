import type { Request, Response } from "express";
import { roomService } from "@/services/room.service";
import { createRoomSchema, roomIdSchema, userIdSchema } from "@/schemas/room.schema";
import { AppError } from "@/utils/AppError";

export const roomsController = {
  async getOne(req: Request, res: Response) {
    const parsed = roomIdSchema.safeParse(req.params.roomId);
    if (!parsed.success) {
      throw new AppError(400, "Invalid room id");
    }
    const room = await roomService.getRoom(parsed.data);
    res.json({ room, role: res.locals.role });
  },
  async list(_req: Request, res: Response) {
    const parsed = userIdSchema.safeParse(res.locals.userId);
    if (!parsed.success) throw new AppError(401, "Authentication required");

    const rooms = await roomService.listMyRooms(parsed.data);
    res.json({ rooms });
  },

  async stats(_req: Request, res: Response) {
    const parsed = userIdSchema.safeParse(res.locals.userId);
    if (!parsed.success) throw new AppError(401, "Authentication required");

    const stats = await roomService.getStats(parsed.data);
    res.json({ stats });
  },

  async create(req: Request, res: Response) {
    const userId = userIdSchema.safeParse(res.locals.userId);

    if (!userId.success) {
      throw new AppError(401, "Authentication required");
    }

    const validation = createRoomSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(400, "Invalid room information");
    }

    const room = await roomService.createRoom(userId.data, validation.data);

    res.status(201).json({
      message: "Room created successfully",
      room,
    });
  },
};
