import { ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';
import { CreateRobotDto } from './dto/create-robot.dto';
import { DbService } from '../db/db.service';

@Injectable()
export class RobotsService {
  constructor(private dbService: DbService) {}

  async create(dto: CreateRobotDto) {
    const { name, model } = dto;

    try {
      return await this.dbService.robot.create({
        data: { name, model },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Робот с таким именем уже существует');
      }

      throw error;
    }
  }

  findAll() {
    return this.dbService.robot.findMany();
  }
}
