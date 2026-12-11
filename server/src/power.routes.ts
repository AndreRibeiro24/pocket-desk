import { Router } from "express";
import type { Request, Response } from "express";
import { PowerActionSchema } from "@pocketdesk/shared";
import type { ActionResponse, ErrorResponse } from "@pocketdesk/shared";
import { runPowerAction } from "./power.js";

export const powerRouter = Router();

powerRouter.post(
  "/:action",
  (req: Request, res: Response<ActionResponse | ErrorResponse>) => {
    const result = PowerActionSchema.safeParse(req.params.action);

    if (!result.success) {
      res.status(400).json({ error: "Invalid action" });
      return;
    }

    runPowerAction(result.data);
    res.status(200).json({ ok: true });
  },
);
