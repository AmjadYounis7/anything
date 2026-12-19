import type { Request, Response } from "express";
import {
  publicRoomsQuerySchema,
  roomFormSchema,
  roomIdSchema,
} from "@/schemas/room.schema";
import { roomService } from "@/services/room.service";
import { notifyRoom } from "@/socket";
import { validate } from "@/utils/validate";

export const roomsController = {
  async list(_req: Request, res: Response) {
    const rooms = await roomService.listMyRooms(res.locals.userId);
    res.json({ rooms });
  },

  async stats(_req: Request, res: Response) {
    const stats = await roomService.getStats(res.locals.userId);
    res.json({ stats });
  },

  async listPublic(req: Request, res: Response) {
    const query = validate(publicRoomsQuerySchema, req.query);
    res.json(await roomService.listPublic(query, res.locals.userId));
  },

  async getOne(_req: Request, res: Response) {
    const room = await roomService.getRoom(res.locals.roomId);
    res.json({ room, role: res.locals.role });
  },

  async create(req: Request, res: Response) {
    const input = validate(roomFormSchema, req.body);
    const room = await roomService.createRoom(res.locals.userId, input);
    res.status(201).json({ message: "Room created", room });
  },

  async update(req: Request, res: Response) {
    const input = validate(roomFormSchema, req.body);
    const room = await roomService.updateRoom(res.locals.roomId, input);
    notifyRoom(room.id, "room:updated");
    res.json({ message: "Room updated", room });
  },

  async remove(_req: Request, res: Response) {
    await roomService.deleteRoom(res.locals.roomId);
    notifyRoom(res.locals.roomId, "room:deleted");
    res.json({ message: "Room deleted" });
  },

  async joinPublic(req: Request, res: Response) {
    const roomId = validate(roomIdSchema, req.params.roomId);
    const result = await roomService.joinPublicRoom(roomId, res.locals.userId);
    notifyRoom(roomId, "members:changed");
    res.status(201).json(result);
  },
};
