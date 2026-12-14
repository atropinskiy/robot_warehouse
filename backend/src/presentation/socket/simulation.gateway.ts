import { randomUUID } from 'node:crypto';
import { Logger, type OnModuleDestroy } from '@nestjs/common';
import {
  type OnGatewayConnection,
  type OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import {
  SIMULATION_TICK_MS,
  SimulationSocketEvent,
  type ServerToClientEvents,
} from '@robot-warehouse/common-types/socket';
import type { Server, Socket } from 'socket.io';
import { demoRobots } from '../../domain/simulation/demo-robots';
import { DemoSimulation } from '../../domain/simulation/demo-simulation';
import { toRobotSnapshotDto, toRobotTickDto } from './robot-socket.dto';

type NoClientEvents = Record<string, never>;

const DEMO_WAREHOUSE_ID = 'demo';

/**
 * Транслирует демо-симуляцию всем подключённым клиентам:
 * полный снимок при подключении и изменения на каждом тике.
 */
// Демо без авторизации: CORS открыт, данные не привязаны к пользователю.
@WebSocketGateway({ cors: { origin: true, credentials: true } })
export class SimulationGateway
  implements OnGatewayInit, OnGatewayConnection, OnModuleDestroy
{
  @WebSocketServer()
  private readonly server!: Server<NoClientEvents, ServerToClientEvents>;

  private readonly logger = new Logger(SimulationGateway.name);
  private readonly simulation = new DemoSimulation(demoRobots);
  private readonly simulationRunId = randomUUID();
  private timer: NodeJS.Timeout | undefined;

  afterInit(): void {
    this.timer = setInterval(() => this.broadcastTick(), SIMULATION_TICK_MS);
    this.logger.log(`Demo simulation started, tick ${SIMULATION_TICK_MS} ms`);
  }

  handleConnection(client: Socket<NoClientEvents, ServerToClientEvents>) {
    client.emit(SimulationSocketEvent.snapshot, {
      ...this.cursor(),
      robots: this.simulation.snapshots().map(toRobotSnapshotDto),
    });
  }

  onModuleDestroy(): void {
    clearInterval(this.timer);
    this.simulation.stop();
  }

  private broadcastTick(): void {
    const changed = this.simulation.step();
    this.server.emit(SimulationSocketEvent.tick, {
      ...this.cursor(),
      changedRobots: changed.map(toRobotTickDto),
    });
  }

  private cursor() {
    return {
      warehouseId: DEMO_WAREHOUSE_ID,
      simulationRunId: this.simulationRunId,
      tickNumber: this.simulation.tickNumber,
    };
  }
}
