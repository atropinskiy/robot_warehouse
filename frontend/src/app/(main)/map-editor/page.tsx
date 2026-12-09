import { MapEditor } from "@/widgets/map-editor";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Редактор карты · Robot Warehouse" };

export default function Page() {
  return <MapEditor />;
}
