import {
  fromRobotIdDto,
  makePosition,
  RobotDirection,
  RobotModel,
  RobotState,
} from "@robot-warehouse/common-types";
import type { Robot } from "./types";

// TODO: заменить на live-состояние симуляции (sim-store, F3.3).
export const mockRobots: Robot[] = [
  {
    id: fromRobotIdDto("mule-01"),
    name: "Мул-01",
    model: RobotModel.mule,
    direction: RobotDirection.right,
    position: makePosition(4, 7),
    status: RobotState.moving,
    note: "Приёмка → Упаковка",
  },
  {
    id: fromRobotIdDto("lifter-02"),
    name: "Штабелёр-02",
    model: RobotModel.lifter,
    direction: RobotDirection.down,
    position: makePosition(12, 3),
    status: RobotState.atWaypoint,
    note: "Путь занят, ждёт",
  },
  {
    id: fromRobotIdDto("picker-03"),
    name: "Сборщик-03",
    model: RobotModel.picker,
    direction: RobotDirection.left,
    position: makePosition(9, 15),
    status: RobotState.idle,
    note: "Без задания",
  },
  {
    id: fromRobotIdDto("mule-04"),
    name: "Мул-04",
    model: RobotModel.mule,
    direction: RobotDirection.up,
    position: makePosition(17, 11),
    status: RobotState.stopped,
    note: "Остановлен вручную",
  },
];
