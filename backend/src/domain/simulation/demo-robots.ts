import {
  makeRobotId,
  RobotDirection,
  RobotModel,
} from '@robot-warehouse/common-types';
import { makePosition } from '../robot/position';
import type { DemoRobotConfig } from './demo-simulation';
import { rectangleLoop } from './rectangle-loop';

/** Размер демо-поля совпадает с картой фронтенда (20 × 20). */
export const DEMO_GRID_SIZE = 20;

/** Три робота на непересекающихся кольцах. */
export const demoRobots: DemoRobotConfig[] = [
  {
    input: {
      id: makeRobotId('robot-1'),
      name: 'Mule 1',
      model: RobotModel.mule,
      facingDirection: RobotDirection.right,
      position: makePosition(1, 1),
    },
    loop: rectangleLoop(1, 1, 8, 6),
  },
  {
    input: {
      id: makeRobotId('robot-2'),
      name: 'Lifter 1',
      model: RobotModel.lifter,
      facingDirection: RobotDirection.right,
      position: makePosition(11, 2),
    },
    loop: rectangleLoop(11, 2, 18, 9),
  },
  {
    input: {
      id: makeRobotId('robot-3'),
      name: 'Picker 1',
      model: RobotModel.picker,
      facingDirection: RobotDirection.right,
      position: makePosition(3, 11),
    },
    loop: rectangleLoop(3, 11, 16, 17),
  },
];
