import type { RobotDirection, RobotModel } from "@robot-warehouse/common-types";
import type {
  WarehouseBase,
  WarehouseRole,
} from "@robot-warehouse/common-types/warehouse";

export type {
  WarehouseRole,
  WarehouseStatus,
} from "@robot-warehouse/common-types/warehouse";

export type WarehousePreviewRobot = {
  model: RobotModel;
  direction: RobotDirection;
};

export type Warehouse = WarehouseBase & {
  role: WarehouseRole;
  robotCount: number;
  queueSize: number;
  /** Зерно для генерации мини-карты, пока нет настоящего layout с бэкенда. */
  previewSeed: number;
  previewRobots: WarehousePreviewRobot[];
};
