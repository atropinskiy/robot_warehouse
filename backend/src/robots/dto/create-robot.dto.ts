import { ApiProperty } from '@nestjs/swagger';
import { RobotModel } from '@robot-warehouse/common-types';
import {
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateRobotDto {
  @ApiProperty({ example: 'Валли-1', description: 'Имя робота' })
  @IsString({ message: 'Имя должно быть строкой' })
  @IsNotEmpty({ message: 'Имя обязательно' })
  @MinLength(2, { message: 'Имя должно содержать минимум 2 символа' })
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    enum: Object.values(RobotModel),
    description: 'Модель робота',
  })
  @IsEnum(RobotModel)
  model!: RobotModel;
}
