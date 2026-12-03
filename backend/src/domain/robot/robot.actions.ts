import { RobotDirection } from '@robot-warehouse/common-types';
import type { RobotCommand, RobotContext } from './robot.types';

type AssignRoute = (args: {
  context: RobotContext;
  event: Extract<RobotCommand, { type: 'robot.route.assign' }>;
}) => RobotContext;

export const assignRoute: AssignRoute = ({ context, event }) => ({
  ...context,
  route: [...event.route],
});

export function faceNextWaypoint({
  position,
  route: [waypoint],
  facingDirection,
}: RobotContext): RobotDirection {
  if (!waypoint) return facingDirection;

  const dx = waypoint.x - position.x;
  const dy = waypoint.y - position.y;

  if (dy === 0 && dx !== 0) {
    return dx > 0 ? RobotDirection.right : RobotDirection.left;
  }

  if (dx === 0 && dy !== 0) {
    return dy > 0 ? RobotDirection.down : RobotDirection.up;
  }

  return facingDirection;
}

type ReachWaypoint = (args: { context: RobotContext }) => RobotContext;

export const reachWaypoint: ReachWaypoint = ({ context }) => ({
  ...context,
  position: context.route[0],
  route: context.route.slice(1),
});

type ClearRoute = (args: { context: RobotContext }) => RobotContext;

export const clearRoute: ClearRoute = ({ context }) => ({
  ...context,
  route: [],
});
