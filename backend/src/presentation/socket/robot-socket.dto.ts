import { toGridPositionDto, toRobotIdDto } from '@robot-warehouse/common-types';
import type {
  RobotSnapshotDto,
  RobotTickDto,
} from '@robot-warehouse/common-types/socket';
import type { SnapshotFrom } from 'xstate';
import type { robotMachine } from '../../domain/robot/robot.machine';

type RobotSnapshot = Pick<
  SnapshotFrom<typeof robotMachine>,
  'context' | 'value'
>;

export function toRobotTickDto({
  context,
  value,
}: RobotSnapshot): RobotTickDto {
  return {
    id: toRobotIdDto(context.id),
    state: value,
    lastReachedCell: toGridPositionDto(context.position),
    facingDirection: context.facingDirection,
  };
}

export function toRobotSnapshotDto(snapshot: RobotSnapshot): RobotSnapshotDto {
  return {
    ...toRobotTickDto(snapshot),
    name: snapshot.context.name,
    model: snapshot.context.model,
  };
}
