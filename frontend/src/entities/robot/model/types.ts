import type { RobotBase, RobotState } from "@robot-warehouse/common-types";
import type { RobotDirection, RobotModel } from "@/shared/config";

export type RobotStatus = RobotState;

export type Robot = RobotBase & {
  name: string;
  model: RobotModel;
  direction: RobotDirection;
  status: RobotStatus;
  /** Короткое пояснение: текущий маршрут или причина ожидания. */
  note: string;
};
