import type { Request, Response } from "express";
import { codeRunSchema } from "@/schemas/code-run.schema";
import { roomService } from "@/services/room.service";
import { codeRunService } from "@/services/code-run.service";
import { AppError } from "@/utils/AppError";
import { validate } from "@/utils/validate";

export const codeRunController = {
  async run(req: Request, res: Response) {
    const input = validate(codeRunSchema, req.body);
    const room = await roomService.getRoom(res.locals.roomId);
    if (room.mainLanguage !== "python" && room.mainLanguage !== "javascript") {
      throw new AppError(400, "Run supports Python and JavaScript rooms only.");
    }

    const result = await codeRunService.run(input.code, room.mainLanguage);
    res.json({ result });
  },
};
