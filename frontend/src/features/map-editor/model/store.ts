import { create } from "zustand";
import {
  applyTool,
  type EditorTool,
  type MapObject,
  type PlaceError,
} from "@/entities/warehouse";

type MapEditorState = {
  tool: EditorTool;
  objects: MapObject[];
  error: PlaceError | null;
  setTool: (tool: EditorTool) => void;
  clickCell: (x: number, y: number) => void;
  reset: () => void;
};

export const useMapEditorStore = create<MapEditorState>()((set, get) => ({
  tool: "obstacle",
  objects: [],
  error: null,
  setTool: (tool) => set({ tool, error: null }),
  clickCell: (x, y) => {
    const { tool, objects } = get();
    const result = applyTool(objects, tool, x, y);
    set({ objects: result.objects, error: result.error ?? null });
  },
  reset: () => set({ objects: [], error: null }),
}));
