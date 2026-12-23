import { CreateRobotForm } from "@/features/create-robot";
import { Heading, Text } from "@/shared/ui";
import { RobotList } from "@/widgets/robot-list";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Диспетчерская · Robot Warehouse" };

export default function Page() {
  return (
    <>
      <Heading as="h1" variant="page" className="mb-1.5">
        Диспетчерская
      </Heading>
      <Text tone="muted" className="mb-6 text-[15px]">
        Карта склада и управление симуляцией в реальном времени.
      </Text>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_640px]">
        <section>
          <RobotList />
        </section>
        <section>
          <CreateRobotForm />
        </section>
      </div>
    </>
  );
}
