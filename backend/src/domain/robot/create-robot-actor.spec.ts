import {
  makeRobotId,
  RobotDirection,
  RobotModel,
  RobotState,
} from '@robot-warehouse/common-types';
import { createRobotActor } from './create-robot-actor';
import { makePosition } from './position';
import type { RobotInput } from './robot.types';

describe('createRobotActor', () => {
  const input: RobotInput = {
    id: makeRobotId('robot-1'),
    name: 'Robot 1',
    model: RobotModel.mule,
    facingDirection: RobotDirection.right,
    position: makePosition(1, 1),
  };

  let actor: ReturnType<typeof createRobotActor>;

  beforeEach(() => {
    actor = createRobotActor(input);
  });

  afterEach(() => {
    actor.stop();
  });

  it('returns an actor that starts only when explicitly requested', () => {
    const observer = jest.fn();
    actor.subscribe(observer);

    expect(observer).not.toHaveBeenCalled();

    actor.start();

    expect(observer).toHaveBeenCalledTimes(1);
  });

  it('starts in idle and remains active', () => {
    actor.start();

    expect(actor.getSnapshot().value).toBe(RobotState.idle);
    expect(actor.getSnapshot().status).toBe('active');
  });

  it('initializes the robot ID, position and an empty route from input', () => {
    actor.start();

    expect(actor.id).toBe(input.id);
    expect(actor.getSnapshot().context).toEqual({
      ...input,
      route: [],
    });
  });

  it('creates independent actors with their own initial contexts', () => {
    const otherInput: RobotInput = {
      id: makeRobotId('robot-2'),
      name: 'Robot 2',
      model: RobotModel.picker,
      facingDirection: RobotDirection.left,
      position: makePosition(2, 3),
    };
    const otherActor = createRobotActor(otherInput);

    try {
      actor.start();
      otherActor.start();

      expect(otherActor).not.toBe(actor);
      expect(otherActor.id).toBe(otherInput.id);
      expect(otherActor.getSnapshot().context).toEqual({
        ...otherInput,
        route: [],
      });
      expect(actor.getSnapshot().context).toEqual({
        ...input,
        route: [],
      });
      expect(otherActor.getSnapshot().context.route).not.toBe(
        actor.getSnapshot().context.route,
      );
    } finally {
      otherActor.stop();
    }
  });
});
