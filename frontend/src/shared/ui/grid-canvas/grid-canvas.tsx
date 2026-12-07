"use client";

import { Layer, Line, Rect, Stage } from "react-konva";

export type GridCell = { x: number; y: number; color: string };

type Props = {
  cols: number;
  rows: number;
  cellSize: number;
  cells: GridCell[];
  onCellClick?: (x: number, y: number) => void;
};

export const GridCanvas = ({
  cols,
  rows,
  cellSize,
  cells,
  onCellClick,
}: Props) => {
  const width = cols * cellSize;
  const height = rows * cellSize;

  return (
    <Stage
      width={width}
      height={height}
      onPointerDown={(e) => {
        const pos = e.target.getStage()?.getPointerPosition();
        if (!pos) return;
        onCellClick?.(
          Math.floor(pos.x / cellSize),
          Math.floor(pos.y / cellSize),
        );
      }}
    >
      <Layer listening={false}>
        {Array.from({ length: cols + 1 }, (_, i) => (
          <Line
            key={`v${i}`}
            points={[i * cellSize, 0, i * cellSize, height]}
            stroke="#d4d4d8"
            strokeWidth={1}
          />
        ))}
        {Array.from({ length: rows + 1 }, (_, i) => (
          <Line
            key={`h${i}`}
            points={[0, i * cellSize, width, i * cellSize]}
            stroke="#d4d4d8"
            strokeWidth={1}
          />
        ))}
      </Layer>
      <Layer listening={false}>
        {cells.map((c) => (
          <Rect
            key={`${c.x}:${c.y}`}
            x={c.x * cellSize + 1}
            y={c.y * cellSize + 1}
            width={cellSize - 2}
            height={cellSize - 2}
            fill={c.color}
          />
        ))}
      </Layer>
    </Stage>
  );
};
