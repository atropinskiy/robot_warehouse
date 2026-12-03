import { RobotState } from "@robot-warehouse/common-types";
import { Badge } from "@/shared/ui";
import { robotStatusLabel } from "../model/labels";
import type { RobotStatus } from "../model/types";

const statusVariant = {
  [RobotState.idle]: "success",
  [RobotState.atWaypoint]: "info",
  [RobotState.moving]: "info",
  [RobotState.paused]: "warning",
  [RobotState.stopped]: "destructive",
} as const satisfies Record<RobotStatus, string>;

export function RobotStatusBadge({ status }: { status: RobotStatus }) {
  return (
    <Badge variant={statusVariant[status]} className="rounded-md font-semibold">
      {robotStatusLabel[status]}
    </Badge>
  );
}
