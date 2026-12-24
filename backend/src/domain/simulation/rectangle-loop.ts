import { makePosition } from '../robot/position';
import type { Position } from '../robot/robot.types';

/**
 * Замкнутый маршрут по периметру прямоугольника по часовой стрелке.
 * Старт — левый верхний угол: он не входит в начало массива и стоит последним,
 * как того требует машина робота.
 */
export function rectangleLoop(
  left: number,
  top: number,
  right: number,
  bottom: number,
): Position[] {
  if (right <= left || bottom <= top) {
    throw new RangeError('rectangle must be at least 2x2 cells');
  }

  const route: Position[] = [];
  for (let x = left + 1; x <= right; x++) route.push(makePosition(x, top));
  for (let y = top + 1; y <= bottom; y++) route.push(makePosition(right, y));
  for (let x = right - 1; x >= left; x--) route.push(makePosition(x, bottom));
  for (let y = bottom - 1; y >= top; y--) route.push(makePosition(left, y));
  return route;
}
