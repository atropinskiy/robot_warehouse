import { z } from "zod";
import { RobotModel } from "@robot-warehouse/common-types";

export const createRobotSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Минимум 2 символа")
    .max(100, "Максимум 100 символов"),
  model: z.enum(RobotModel, { error: "Выберите модель" }),
});

export type CreateRobot = z.infer<typeof createRobotSchema>;
