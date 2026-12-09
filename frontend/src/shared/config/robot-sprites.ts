import type { RobotDirection, RobotModel } from "@robot-warehouse/common-types";

/** Путь к спрайту из `public/robots`, например `/robots/mule/mule_right.svg`. */
export function getRobotSpriteSrc(
  model: RobotModel,
  direction: RobotDirection,
): string {
  return `/robots/${model}/${model}_${direction}.svg`;
}
