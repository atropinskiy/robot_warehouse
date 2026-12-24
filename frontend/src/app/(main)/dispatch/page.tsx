import type { Metadata } from "next";
import { SimulationMap } from "@/widgets/simulation-map";

export const metadata: Metadata = { title: "Диспетчерская · Robot Warehouse" };

export default function Page() {
  return <SimulationMap />;
}
