export { ApiError } from "./api-error";
export { login, register, logout, getMe, refresh } from "./auth";
export { createRobot, getRobots } from "./robots";
export { httpClient, request } from "./http-client";
export type {
  LoginDto,
  RegisterDto,
  UserEntity,
  CreateRobotDto,
  RobotEntity,
} from "./generated/types";
export * from "./socket";
