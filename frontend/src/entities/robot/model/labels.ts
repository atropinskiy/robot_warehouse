import { RobotState } from "@robot-warehouse/common-types";
import type { RobotStatus } from "./types";

export const robotStatusLabel: Record<RobotStatus, string> = {
  [RobotState.idle]: "Свободен",
  [RobotState.atWaypoint]: "В точке маршрута",
  [RobotState.moving]: "В движении",
  [RobotState.paused]: "На паузе",
  [RobotState.stopped]: "Остановлен",
};
