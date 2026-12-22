import Image from "next/image";
import { RobotDirection } from "@robot-warehouse/common-types";
import type { RobotEntity } from "@/shared/api";
import { getRobotSpriteSrc } from "@/shared/config";
import { HStack, Text } from "@/shared/ui";
import { robotModelLabel } from "../model/labels";

export function RobotListItem({ robot }: { robot: RobotEntity }) {
  const { name, model } = robot;

  return (
    <HStack align="center" gap="md" className="py-2">
      <Image
        src={getRobotSpriteSrc(model, RobotDirection.down)}
        alt=""
        width={40}
        height={40}
        unoptimized
      />
      <Text className="font-semibold">{name}</Text>
      <Text tone="muted">{robotModelLabel[model]}</Text>
    </HStack>
  );
}
