import { ApiProperty } from '@nestjs/swagger';
import { RobotModel } from '@robot-warehouse/common-types';

export class RobotEntity {
  @ApiProperty({
    example: '86e80c31-0a1d-4498-a2f4-9fcc2dbda2d3',
    description: 'Идентификатор робота',
  })
  id: string;

  @ApiProperty({ example: 'Валли-1', description: 'Имя робота' })
  name: string;

  @ApiProperty({
    enum: Object.values(RobotModel),
    description: 'Модель робота',
  })
  model: RobotModel;

  @ApiProperty({ description: 'Дата создания' })
  createdAt: Date;

  @ApiProperty({ description: 'Дата последнего обновления' })
  updatedAt: Date;
}
