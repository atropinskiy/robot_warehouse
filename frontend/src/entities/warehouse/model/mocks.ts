import { RobotDirection, RobotModel } from "@robot-warehouse/common-types";
import type { Warehouse } from "./types";

// TODO: заменить на данные из API складов (F5.5).
export const mockWarehouses: Warehouse[] = [
  {
    id: "central",
    name: "Центральный склад",
    status: "running",
    role: "owner",
    robotCount: 4,
    queueSize: 9,
    size: { width: 20, height: 20 },
    previewSeed: 3,
    previewRobots: [
      { model: RobotModel.mule, direction: RobotDirection.right },
      { model: RobotModel.lifter, direction: RobotDirection.down },
      { model: RobotModel.picker, direction: RobotDirection.left },
      { model: RobotModel.mule, direction: RobotDirection.up },
    ],
  },
  {
    id: "north",
    name: "Склад «Север»",
    status: "paused",
    role: "owner",
    robotCount: 3,
    queueSize: 5,
    size: { width: 20, height: 20 },
    previewSeed: 11,
    previewRobots: [
      { model: RobotModel.picker, direction: RobotDirection.down },
      { model: RobotModel.mule, direction: RobotDirection.left },
      { model: RobotModel.lifter, direction: RobotDirection.up },
    ],
  },
  {
    id: "sorting-hub",
    name: "Сортировочный хаб",
    status: "stopped",
    role: "observer",
    robotCount: 2,
    queueSize: 0,
    size: { width: 20, height: 20 },
    previewSeed: 27,
    previewRobots: [
      { model: RobotModel.lifter, direction: RobotDirection.right },
      { model: RobotModel.mule, direction: RobotDirection.down },
    ],
  },
];
