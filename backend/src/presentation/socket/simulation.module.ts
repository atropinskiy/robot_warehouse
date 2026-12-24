import { Module } from '@nestjs/common';
import { SimulationGateway } from './simulation.gateway';

@Module({
  providers: [SimulationGateway],
})
export class SimulationModule {}
