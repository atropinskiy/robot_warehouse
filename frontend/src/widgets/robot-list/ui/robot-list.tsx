"use client";

import { RobotListItem, useRobots } from "@/entities/robot";
import { Text, Card, CardContent, CardHeader, Heading } from "@/shared/ui";

export function RobotList() {
  const { data, error, isLoading, isError } = useRobots();

  if (isLoading) return <Text>Загрузка...</Text>;

  if (isError) return <Text>Ошибка: {error.message}</Text>;

  if (data?.length === 0) return <Text>Роботов пока нет</Text>;

  return (
    <Card className="rounded-[14px]">
      <CardHeader>
        <Heading as="h3" variant="section" className="text-[15px]">
          Роботы
        </Heading>
      </CardHeader>
      <CardContent>
        <ul className="divide-y divide-border">
          {data?.map((robot) => (
            <li key={robot.id}>
              <RobotListItem robot={robot} />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
