import {
  makeRobotId,
  makePosition,
  RobotDirection,
  RobotModel,
  RobotState,
} from '@robot-warehouse/common-types';
import { createActor } from 'xstate';
import { robotMachine } from '../../domain/robot/robot.machine';
import { toRobotSnapshotDto, toRobotTickDto } from './robot-socket.dto';

it('projects spawn metadata and the current heading into socket DTOs', () => {
  const id = makeRobotId('robot-1');
  const actor = createActor(
    robotMachine.provide({ guards: { 'route.isValid': () => true } }),
    {
      input: {
        id,
        name: 'Robot 1',
        model: RobotModel.picker,
        position: makePosition(1, 1),
        facingDirection: RobotDirection.left,
      },
    },
  );

  actor.start();
  try {
    expect(toRobotSnapshotDto(actor.getSnapshot())).toEqual({
      id: 'robot-1',
      name: 'Robot 1',
      model: RobotModel.picker,
      state: RobotState.idle,
      lastReachedCell: { x: 1, y: 1 },
      facingDirection: RobotDirection.left,
    });

    actor.send({
      type: 'robot.route.assign',
      robotId: id,
      route: [makePosition(1, 2)],
    });
    actor.send({ type: 'robot.move.start' });
    expect(toRobotTickDto(actor.getSnapshot())).toEqual({
      id: 'robot-1',
      state: RobotState.moving,
      lastReachedCell: { x: 1, y: 1 },
      facingDirection: RobotDirection.down,
    });

    actor.send({ type: 'robot.waypoint.reached' });
    expect(toRobotTickDto(actor.getSnapshot())).toMatchObject({
      state: RobotState.idle,
      lastReachedCell: { x: 1, y: 2 },
      facingDirection: RobotDirection.down,
    });
  } finally {
    actor.stop();
  }
});
