import { Test } from '@nestjs/testing';
import { RobotModel } from '@robot-warehouse/common-types';
import { RobotModel as PrismaRobotModel } from '../../generated/prisma/enums';
import { DbService } from '../db/db.service';
import { RobotsService } from './robots.service';
import { ConflictException } from '@nestjs/common';
import { Prisma } from 'generated/prisma/client';

jest.mock('generated/prisma/client', () => {
  class PrismaClientKnownRequestError extends Error {
    code: string;
    constructor(message: string, options: { code: string }) {
      super(message);
      this.code = options.code;
    }
  }
  return { PrismaClient: class {}, Prisma: { PrismaClientKnownRequestError } };
});

describe('RobotsService', () => {
  let service: RobotsService;
  const dbMock = { robot: { create: jest.fn(), findMany: jest.fn() } };

  beforeEach(async () => {
    jest.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [RobotsService, { provide: DbService, useValue: dbMock }],
    }).compile();
    service = moduleRef.get(RobotsService);
  });

  it('создаёт робота', async () => {
    const dto = { name: 'Валли-1', model: RobotModel.mule };
    dbMock.robot.create.mockResolvedValue({ id: 'x', ...dto });

    await expect(service.create(dto)).resolves.toMatchObject(dto);
    expect(dbMock.robot.create).toHaveBeenCalledWith({ data: dto });
  });

  it('получает всех роботов', async () => {
    const dto = [
      { id: 'x', name: 'Валли-1', model: RobotModel.mule },
      { id: 'y', name: 'Валли-2', model: RobotModel.lifter },
    ];
    dbMock.robot.findMany.mockResolvedValue(dto);

    await expect(service.findAll()).resolves.toEqual(dto);
  });

  it('бросает ConflictException при дубле имени (P2002)', async () => {
    const dto = { name: 'Валли-1', model: RobotModel.mule };
    dbMock.robot.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('dup', {
        code: 'P2002',
        clientVersion: 'test',
      }),
    );

    await expect(service.create(dto)).rejects.toBeInstanceOf(ConflictException);
  });

  it('пробрасывает остальные ошибки как есть', async () => {
    const dto = { name: 'Валли-1', model: RobotModel.mule };
    const error = new Error('db dowm');
    dbMock.robot.create.mockRejectedValue(error);

    await expect(service.create(dto)).rejects.toBe(error);
  });

  it('значения enum в Prisma совпадают с common-types', () => {
    expect(Object.values(PrismaRobotModel).sort()).toEqual(
      Object.values(RobotModel).sort(),
    );
  });
});
