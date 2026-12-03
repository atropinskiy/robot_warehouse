import {
  DEMO_FROM,
  DEMO_TO,
  datesBetween,
  dayStart,
  type FailureReason,
  type TaskStatus,
} from "../model/filters";

export interface TimeInterval {
  start: number;
  end: number;
}

export type RobotState = "busy" | "waiting" | "idle" | "broken";

export interface Task {
  id: string;
  warehouseId: string;
  origin: string;
  destination: string;
  robotId: string | null;
  robotName: string | null;
  author: string;
  status: TaskStatus;
  reason: FailureReason | null;
  createdAt: number;
  assignedAt: number | null;
  finishedAt: number | null;
}

interface RobotRecord {
  id: string;
  name: string;
  warehouseId: string;
}
interface StateInterval extends TimeInterval {
  robotId: string;
  warehouseId: string;
  state: RobotState;
}
interface SimulationPause extends TimeInterval {
  warehouseId: string;
}

export interface MockDataset {
  warehouses: typeof demoWarehouses;
  robots: RobotRecord[];
  tasks: Task[];
  states: StateInterval[];
  pauses: SimulationPause[];
}

export const demoWarehouses = [
  { id: "central", name: "Центральный склад" },
  { id: "north", name: "Склад «Север»" },
  { id: "empty", name: "Новый склад" },
];

const authors = ["atropinskiy", "m.ivanova", "d.petrov", "a.smirnova"];
const routes = [
  ["Приёмка", "Упаковка"],
  ["Стеллаж A", "Отгрузка"],
  ["Приёмка", "Стеллаж C"],
  ["Упаковка", "Отгрузка"],
  ["Стеллаж B", "Упаковка"],
] as const;
const failureReasons: FailureReason[] = [
  "no_path",
  "no_path",
  "no_path",
  "deadlock",
  "robot_broken",
];

function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4_294_967_296;
  };
}

// Продвигаем часы симуляции через обеденную паузу, сохраняя активную длительность.
function advance(start: number, duration: number, pause: TimeInterval) {
  let result = start + duration;
  if (start < pause.end && result > pause.start) {
    result += pause.end - Math.max(start, pause.start);
  }
  return result;
}

function createMockDataset(): MockDataset {
  const data: MockDataset = {
    warehouses: demoWarehouses,
    robots: [],
    tasks: [],
    states: [],
    pauses: [],
  };
  let taskNumber = 1;

  for (const [warehouseIndex, warehouse] of demoWarehouses
    .slice(0, 2)
    .entries()) {
    const names =
      warehouseIndex === 0
        ? ["Мул-01", "Мул-02", "Штабелёр-03", "Сборщик-04"]
        : ["Мул-05", "Штабелёр-06", "Сборщик-07"];
    const robots = names.map((name, index) => ({
      id: `${warehouse.id}-${index}`,
      name,
      warehouseId: warehouse.id,
    }));
    data.robots.push(...robots);

    for (const [dayIndex, date] of datesBetween(DEMO_FROM, DEMO_TO).entries()) {
      const shiftStart = dayStart(date) + 8 * 3_600_000;
      const shiftEnd = shiftStart + 8 * 3_600_000;
      const pause = {
        start: shiftStart + 4 * 3_600_000,
        end: shiftStart + 4.25 * 3_600_000,
        warehouseId: warehouse.id,
      };
      data.pauses.push(pause);

      for (const [robotIndex, robot] of robots.entries()) {
        const random = seededRandom(
          42 + warehouseIndex * 100_000 + dayIndex * 101 + robotIndex * 7001,
        );
        const addState = (start: number, end: number, state: RobotState) => {
          if (end > start)
            data.states.push({
              start,
              end,
              state,
              robotId: robot.id,
              warehouseId: warehouse.id,
            });
        };
        let cursor = shiftStart;

        while (cursor < shiftEnd) {
          const idleMs =
            (35 +
              random() * (110 + robotIndex * 40) +
              Math.sin(dayIndex * 0.7) * 30) *
            1_000;
          const assignedAt = Math.min(advance(cursor, idleMs, pause), shiftEnd);
          addState(cursor, assignedAt, "idle");
          if (assignedAt >= shiftEnd) break;

          const activeMs = Math.round(180 + random() * 210) * 1_000;
          const plannedEnd = advance(assignedAt, activeMs, pause);
          const finishedAt = Math.min(plannedEnd, shiftEnd);
          const reason =
            random() < 0.023
              ? failureReasons[Math.floor(random() * failureReasons.length)]
              : null;
          const isRunning = date === DEMO_TO && plannedEnd > shiftEnd;
          const route = routes[Math.floor(random() * routes.length)];
          const queueMs = Math.round(8 + random() * 110) * 1_000;
          data.tasks.push({
            id: `T-${String(taskNumber++).padStart(5, "0")}`,
            warehouseId: warehouse.id,
            origin: route[0],
            destination: route[1],
            robotId: robot.id,
            robotName: robot.name,
            author:
              authors[Math.floor(Math.pow(random(), 1.5) * authors.length)],
            status: isRunning ? "in_progress" : reason ? "failed" : "done",
            reason: isRunning ? null : reason,
            createdAt: Math.max(shiftStart, assignedAt - queueMs),
            assignedAt,
            finishedAt: isRunning ? null : finishedAt,
          });

          const waitStart = Math.min(
            advance(assignedAt, activeMs * 0.45, pause),
            finishedAt,
          );
          const waitEnd = Math.min(
            advance(waitStart, activeMs * (0.03 + random() * 0.14), pause),
            finishedAt,
          );
          addState(assignedAt, waitStart, "busy");
          addState(waitStart, waitEnd, "waiting");
          addState(waitEnd, finishedAt, "busy");
          cursor = finishedAt;
          if (reason === "robot_broken" && !isRunning) {
            const repairedAt = Math.min(
              advance(cursor, 180_000, pause),
              shiftEnd,
            );
            addState(cursor, repairedAt, "broken");
            cursor = repairedAt;
          }
        }
      }
    }

    for (let index = 0; index < 3; index++) {
      data.tasks.push({
        id: `T-${String(taskNumber++).padStart(5, "0")}`,
        warehouseId: warehouse.id,
        origin: "Приёмка",
        destination: "Упаковка",
        robotId: null,
        robotName: null,
        author: authors[index],
        status: "queued",
        reason: null,
        createdAt: dayStart(DEMO_TO) + 16 * 3_600_000 - (index + 1) * 10_000,
        assignedAt: null,
        finishedAt: null,
      });
    }
  }
  return data;
}

let cachedDataset: MockDataset | undefined;
// Возвращает воспроизводимый набор заданий, роботов и складов.
export function getMockDataset() {
  // Данные стабильны при смене фильтров.
  cachedDataset ??= createMockDataset();
  return cachedDataset;
}
