import {
  makeRobotId,
  RobotDirection,
  RobotModel,
} from '@robot-warehouse/common-types';
import { makePosition } from '../robot/position';
import { DemoSimulation } from './demo-simulation';
import { rectangleLoop } from './rectangle-loop';

const positionOf = (simulation: DemoSimulation) => {
  const { x, y } = simulation.snapshots()[0].context.position;
  return { x, y };
};

const createSimulation = () =>
  new DemoSimulation([
    {
      input: {
        id: makeRobotId('robot-1'),
        name: 'Robot 1',
        model: RobotModel.mule,
        facingDirection: RobotDirection.right,
        position: makePosition(1, 1),
      },
      loop: rectangleLoop(1, 1, 2, 2),
    },
  ]);

describe('rectangleLoop', () => {
  it('обходит периметр по часовой стрелке и возвращается в старт', () => {
    expect(rectangleLoop(1, 1, 2, 2)).toEqual([
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
    ]);
  });

  it('отклоняет вырожденный прямоугольник', () => {
    expect(() => rectangleLoop(1, 1, 1, 5)).toThrow(RangeError);
  });
});

describe('DemoSimulation', () => {
  it('после создания робот стоит в старте с назначенным маршрутом', () => {
    const simulation = createSimulation();

    expect(simulation.tickNumber).toBe(0);
    expect(positionOf(simulation)).toEqual({ x: 1, y: 1 });
    expect(simulation.snapshots()[0].value).toBe('atWaypoint');
  });

  it('за тик робот проходит ровно одну клетку маршрута', () => {
    const simulation = createSimulation();

    simulation.step(); // начало первого участка
    expect(positionOf(simulation)).toEqual({ x: 1, y: 1 });

    const visited = [1, 2, 3, 4].map(() => {
      simulation.step();
      return positionOf(simulation);
    });

    expect(visited).toEqual([
      { x: 2, y: 1 },
      { x: 2, y: 2 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
    ]);
    expect(simulation.tickNumber).toBe(5);
  });

  it('после круга начинает тот же маршрут заново', () => {
    const simulation = createSimulation();
    for (let i = 0; i < 5; i++) simulation.step();

    simulation.step();

    expect(positionOf(simulation)).toEqual({ x: 2, y: 1 });
    expect(simulation.snapshots()[0].value).toBe('moving');
  });

  it('возвращает изменившихся роботов', () => {
    const simulation = createSimulation();

    expect(simulation.step()).toHaveLength(1);
  });
});
