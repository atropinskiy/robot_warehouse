import {
  fromGridPositionDto,
  fromRobotIdDto,
  isGridPosition,
  isRobotId,
  makeBrand,
  makeRobotId,
  toGridPositionDto,
  toRobotIdDto,
} from '@robot-warehouse/common-types';

describe('shared robot brands', () => {
  it('checks IDs at the transport boundary', () => {
    expect(isRobotId('robot-1')).toBe(true);
    expect(isRobotId('  ')).toBe(false);
    expect(isRobotId(1)).toBe(false);
    expect(isRobotId(null)).toBe(false);
  });

  it('brands a value without calling a validator', () => {
    expect(makeBrand<number, 'CoordinateX'>(-1)).toBe(-1);
  });

  it('preserves ID and coordinate values across DTO conversions', () => {
    const id = 'robot-1';
    const position = { x: 0, y: 2 };

    expect(toRobotIdDto(fromRobotIdDto(id))).toBe(id);
    expect(toRobotIdDto(makeRobotId(id))).toBe(id);
    expect(toGridPositionDto(fromGridPositionDto(position))).toEqual(position);
  });

  it('checks both coordinates of an external position', () => {
    expect(isGridPosition({ x: 0, y: 2 })).toBe(true);
    expect(isGridPosition({ x: 0 })).toBe(false);
    expect(isGridPosition({ x: '0', y: 2 })).toBe(false);
    expect(isGridPosition({ x: 0, y: -1 })).toBe(false);
    expect(isGridPosition(null)).toBe(false);
  });
});
