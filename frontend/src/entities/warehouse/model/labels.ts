import {
  WarehouseRole,
  WarehouseStatus,
} from "@robot-warehouse/common-types/warehouse";

export const warehouseStatusLabel: Record<WarehouseStatus, string> = {
  [WarehouseStatus.running]: "Симуляция идёт",
  [WarehouseStatus.paused]: "Пауза",
  [WarehouseStatus.stopped]: "Остановлен",
};

export const warehouseRoleLabel: Record<WarehouseRole, string> = {
  [WarehouseRole.owner]: "Владелец",
  [WarehouseRole.observer]: "Наблюдатель",
};
