import type { RobotSelfState } from "@robot-warehouse/common-types";
import type { RobotDirection, RobotModel } from "@/shared/config";

export type RobotStatus = RobotSelfState["state"];

export type Robot = {
  id: string;
  name: string;
  model: RobotModel;
  direction: RobotDirection;
  position: { x: number; y: number };
  status: RobotStatus;
  /** Короткое пояснение: текущий маршрут или причина ожидания. */
  note: string;
};
