import {
  robotsControllerCreateRobot,
  robotsControllerGetRobots,
} from "./generated/robots/robots";
import type { CreateRobotDto, RobotEntity } from "./generated/types";
import { httpClient } from "./http-client";

export const createRobot = (robotDto: CreateRobotDto): Promise<RobotEntity> =>
  robotsControllerCreateRobot(robotDto, {}, httpClient);

export const getRobots = (): Promise<RobotEntity[]> =>
  robotsControllerGetRobots({}, httpClient);
