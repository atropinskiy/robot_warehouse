import Image from "next/image";
import { RobotDirection, type RobotModel } from "@robot-warehouse/common-types";
import { Card, Heading } from "@/shared/ui";
import { getRobotSpriteSrc } from "@/shared/config";
import { robotModelLabel } from "../model/labels";
import { cn } from "@/shared/lib";

export function RobotCard({
  robotModel,
  className,
}: {
  robotModel: RobotModel;
  className?: string;
}) {
  return (
    <Card className={cn("gap-0 py-0", className)}>
      <div className="border-b border-border">
        <Image
          className="mx-auto"
          src={getRobotSpriteSrc(robotModel, RobotDirection.down)}
          alt=""
          width={160}
          height={160}
          unoptimized
        />
      </div>
      <div className="p-4">
        <Heading as="h3" variant="card">
          {robotModelLabel[robotModel]}
        </Heading>
      </div>
    </Card>
  );
}
