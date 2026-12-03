

export const RobotState = {
  stopped: 'stopped',
  moving: 'moving',
  paused: 'paused',
  idle:'idle',
  atWaypoint:'atWaypoint',
} as const

export type RobotSelfState = {
  state: typeof RobotState[keyof typeof RobotState]
}
