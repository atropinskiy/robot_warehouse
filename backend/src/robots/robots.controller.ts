import { Controller, Post, Body, Get } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { RobotsService } from './robots.service';
import { CreateRobotDto } from './dto/create-robot.dto';
import { RobotEntity } from './entities/robot.entity';

@ApiTags('robots')
@Controller('robots')
export class RobotsController {
  constructor(private robotsService: RobotsService) {}

  @Post()
  @ApiCreatedResponse({ type: RobotEntity })
  @ApiOperation({ summary: 'Создание нового робота' })
  @ApiBadRequestResponse({ description: 'Некорректные данные (валидация DTO)' })
  @ApiConflictResponse({
    description: 'Робот с таким именем уже существует',
  })
  async createRobot(@Body() dto: CreateRobotDto) {
    return await this.robotsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ type: [RobotEntity] })
  @ApiOperation({ summary: 'Получение всех существующих роботов' })
  getRobots() {
    return this.robotsService.findAll();
  }
}
