import { RobotState } from '@robot-warehouse/common-types';
import { and, assertEvent, assign, setup } from 'xstate';
import {
  assignRoute,
  clearRoute,
  faceNextWaypoint,
  reachWaypoint,
} from './robot.actions';
import {
  hasWaypoint,
  isOwnCommand,
  routeCompletes,
  routeContinues,
} from './robot.guards';
import type { RobotContext, RobotEvent, RobotInput } from './robot.types';

export const robotMachine = setup({
  types: {
    context: {} as RobotContext,
    input: {} as RobotInput,
    events: {} as RobotEvent,
  },
  guards: {
    'command.own': isOwnCommand,
    // TODO: Реализовать проверку маршрута с учётом планировки и покрыть интеграционным тестом без подмены guard.
    'route.isValid': () => false,
    'route.hasWaypoint': hasWaypoint,
    'route.continues': routeContinues,
    'route.completes': routeCompletes,
  },
  actions: {
    assignRoute: assign(({ context, event }) => {
      assertEvent(event, 'robot.route.assign');
      return assignRoute({ context, event });
    }),
    faceNextWaypoint: assign({
      facingDirection: ({ context }) => faceNextWaypoint(context),
    }),
    reachWaypoint: assign(reachWaypoint),
    notifyMoveCompleted: () => undefined,
    clearRoute: assign(clearRoute),
  },
}).createMachine({
  id: 'robot',
  initial: RobotState.idle,
  context: ({ input }) => ({ ...input, route: [] }),
  states: {
    [RobotState.idle]: {
      on: {
        'robot.route.assign': {
          guard: and(['command.own', 'route.isValid']),
          target: RobotState.atWaypoint,
          actions: 'assignRoute',
        },
      },
    },
    [RobotState.atWaypoint]: {
      on: {
        'robot.move.start': {
          guard: 'route.hasWaypoint',
          target: RobotState.moving,
          actions: 'faceNextWaypoint',
        },
        'robot.pause': {
          guard: 'command.own',
          target: RobotState.paused,
        },
        'robot.stop': {
          guard: 'command.own',
          target: RobotState.stopped,
          actions: 'clearRoute',
        },
      },
    },
    [RobotState.moving]: {
      on: {
        'robot.waypoint.reached': [
          {
            guard: 'route.continues',
            target: RobotState.atWaypoint,
            actions: ['reachWaypoint', 'notifyMoveCompleted'],
          },
          {
            guard: 'route.completes',
            target: RobotState.idle,
            actions: ['reachWaypoint', 'notifyMoveCompleted'],
          },
        ],
      },
    },
    [RobotState.paused]: {
      on: {
        'robot.resume': {
          guard: and(['command.own', 'route.hasWaypoint']),
          target: RobotState.atWaypoint,
        },
        'robot.pause': {
          guard: 'command.own',
        },
        'robot.stop': {
          guard: 'command.own',
          target: RobotState.stopped,
          actions: 'clearRoute',
        },
      },
    },
    [RobotState.stopped]: {
      on: {
        'robot.reset': {
          guard: 'command.own',
          target: RobotState.idle,
        },
        'robot.stop': {
          guard: 'command.own',
        },
      },
    },
  },
});
