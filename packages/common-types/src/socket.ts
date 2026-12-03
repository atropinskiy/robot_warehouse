import type {
  GridPositionDto,
  RobotDirection,
  RobotIdDto,
  RobotModel,
  RobotSelfState,
} from './robot'
import type { WarehouseIdDto } from './warehouse'

export const SimulationSocketEvent = {
  tick: 'simulation.tick',
  snapshot: 'simulation.snapshot',
} as const

export type RobotTickDto = {
  id: RobotIdDto
  state: RobotSelfState['state']
  position: GridPositionDto
  direction: RobotDirection
}

export type RobotSnapshotDto = RobotTickDto & {
  name: string
  model: RobotModel
}

type SimulationCursorDto = {
  warehouseId: WarehouseIdDto
  runId: string
  seq: number
}

export type SimulationTickEvent = SimulationCursorDto & {
  robots: RobotTickDto[]
}

export type SimulationSnapshotEvent = SimulationCursorDto & {
  robots: RobotSnapshotDto[]
}

export type ServerToClientEvents = {
  [SimulationSocketEvent.tick]: (event: SimulationTickEvent) => void
  [SimulationSocketEvent.snapshot]: (event: SimulationSnapshotEvent) => void
}
