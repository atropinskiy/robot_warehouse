import type {
  GridPosition as Position,
  RobotBase,
  RobotDirection,
  RobotId,
  RobotModel,
} from '@robot-warehouse/common-types';

export type {
  CoordinateX,
  CoordinateY,
  GridPosition as Position,
  RobotId,
} from '@robot-warehouse/common-types';

export type RobotInput = RobotBase & {
  name: string;
  model: RobotModel;
  facingDirection: RobotDirection;
};

export type RobotContext = RobotInput & {
  route: Position[];
};

export type RobotCommand =
  | { type: 'robot.route.assign'; robotId: RobotId; route: Position[] }
  | { type: 'robot.pause'; robotId: RobotId }
  | { type: 'robot.resume'; robotId: RobotId }
  | { type: 'robot.stop'; robotId: RobotId }
  | { type: 'robot.reset'; robotId: RobotId };

export type RobotInternalEvent =
  { type: 'robot.move.start' } | { type: 'robot.waypoint.reached' };

export type RobotEvent = RobotCommand | RobotInternalEvent;
