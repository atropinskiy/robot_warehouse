export const calcCellSize = (
  containerWidth: number,
  cols: number,
  min = 12,
  max = 50,
): number => Math.max(min, Math.min(max, Math.floor(containerWidth / cols)));
