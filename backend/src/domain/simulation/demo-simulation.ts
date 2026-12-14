import { createActor, type ActorRefFrom, type SnapshotFrom } from 'xstate';
import { robotMachine } from '../robot/robot.machine';
import type { Position, RobotInput } from '../robot/robot.types';

export type DemoRobotConfig = {
  input: RobotInput;
  /** Замкнутый маршрут: последняя точка совпадает с `input.position`. */
  loop: Position[];
};

type RobotSnapshot = SnapshotFrom<typeof robotMachine>;

type DemoRobot = {
  actor: ActorRefFrom<typeof robotMachine>;
  loop: Position[];
};

// Проверки маршрута по планировке в машине пока нет: демо-кольца заданы вручную.
const demoMachine = robotMachine.provide({
  guards: { 'route.isValid': () => true },
});

/**
 * Простейший runtime демо-симуляции без таймеров и транспорта.
 * Каждый вызов `step()` — один логический тик: робот завершает текущий участок
 * и сразу начинает следующий. Пройдя круг, робот получает тот же маршрут заново.
 * Роботы ездят по непересекающимся кольцам, поэтому конфликты не обрабатываются.
 */
export class DemoSimulation {
  private readonly robots: DemoRobot[];
  private currentTick = 0;

  constructor(configs: DemoRobotConfig[]) {
    this.robots = configs.map(({ input, loop }) => {
      const actor = createActor(demoMachine, { id: input.id, input });
      actor.start();
      return { actor, loop };
    });
    this.robots.forEach(assignLoop);
  }

  get tickNumber(): number {
    return this.currentTick;
  }

  /** Текущие снимки всех роботов. */
  snapshots(): RobotSnapshot[] {
    return this.robots.map(({ actor }) => actor.getSnapshot());
  }

  /** Продвигает симуляцию на один тик и возвращает снимки изменившихся роботов. */
  step(): RobotSnapshot[] {
    this.currentTick++;
    const changed: RobotSnapshot[] = [];

    for (const robot of this.robots) {
      const before = robot.actor.getSnapshot();
      advance(robot);
      const after = robot.actor.getSnapshot();
      if (after !== before) changed.push(after);
    }

    return changed;
  }

  stop(): void {
    this.robots.forEach(({ actor }) => actor.stop());
  }
}

function assignLoop({ actor, loop }: DemoRobot): void {
  actor.send({
    type: 'robot.route.assign',
    robotId: actor.getSnapshot().context.id,
    route: loop,
  });
}

function advance(robot: DemoRobot): void {
  const { actor } = robot;

  if (actor.getSnapshot().matches('moving')) {
    actor.send({ type: 'robot.waypoint.reached' });
  }
  if (actor.getSnapshot().matches('idle')) {
    assignLoop(robot);
  }
  if (actor.getSnapshot().matches('atWaypoint')) {
    actor.send({ type: 'robot.move.start' });
  }
}
