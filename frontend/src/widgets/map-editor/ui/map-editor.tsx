"use client";

import {
  GRID_SIZE,
  type CellKind,
  type EditorTool,
  type PlaceError,
} from "@/entities/warehouse";
import { useMapEditorStore } from "@/features/map-editor";
import { useElementWidth } from "@/shared/lib/useElementWidth";
import { Button, HStack, VStack, Text } from "@/shared/ui";
import {
  calcCellSize,
  GridCanvas,
  type GridCell,
} from "@/shared/ui/grid-canvas";

const ERROR_MESSAGES: Record<PlaceError, string> = {
  CELL_OCCUPIED: "Клетка уже занята",
  OUT_OF_BOUNDS: "Клетка вне поля",
};

const CELL_COLORS: Record<CellKind, string> = {
  obstacle: "#ff5a5f",
  station: "#3ddc84",
  robot: "#4c9aff",
};

const toolbarButtons: ToolbarButton[] = [
  { tool: "obstacle", title: "Препятствие" },
  { tool: "station", title: "Станция" },
  { tool: "robot", title: "Робот" },
  { tool: "eraser", title: "Стереть" },
];

type ToolbarButton = {
  tool: EditorTool;
  title: string;
};

export const MapEditor = () => {
  const {
    tool: currentTool,
    objects,
    error,
    setTool,
    clickCell,
    reset,
  } = useMapEditorStore();

  const { ref, width } = useElementWidth<HTMLDivElement>();

  const cellSize = calcCellSize(width, GRID_SIZE);

  const cells: GridCell[] = objects.map((o) => ({
    x: o.x,
    y: o.y,
    color: CELL_COLORS[o.kind],
  }));

  const errorText: string | null = error
    ? ERROR_MESSAGES[error] || "Неизвестная ошибка"
    : null;

  return (
    <VStack gap="md">
      <div ref={ref} className="w-full max-w-250">
        <GridCanvas
          cols={GRID_SIZE}
          rows={GRID_SIZE}
          cellSize={cellSize}
          cells={cells}
          onCellClick={clickCell}
        />
      </div>
      <HStack align="center" gap="md">
        {toolbarButtons.map(({ tool, title }) => (
          <Button
            key={tool}
            variant={tool === currentTool ? "default" : "outline"}
            onClick={() => setTool(tool)}
          >
            {title}
          </Button>
        ))}
        <Button variant="secondary" onClick={() => reset()}>
          Очистить
        </Button>
      </HStack>
      {errorText && (
        <Text tone="danger" variant="caption" role="alert">
          {errorText}
        </Text>
      )}
    </VStack>
  );
};
