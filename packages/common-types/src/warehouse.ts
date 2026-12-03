import { makeBrand, type Brand } from '@robot-warehouse/type-utils'

export type WarehouseId = Brand<string, 'WarehouseId'>
export type WarehouseIdDto = string

export function fromWarehouseIdDto(value: WarehouseIdDto): WarehouseId {
  return makeBrand<WarehouseIdDto, 'WarehouseId'>(value)
}

export function toWarehouseIdDto(value: WarehouseId): WarehouseIdDto {
  return value
}

export const WarehouseStatus = {
  running: 'running',
  paused: 'paused',
  stopped: 'stopped',
} as const

export type WarehouseStatus = (typeof WarehouseStatus)[keyof typeof WarehouseStatus]

export const WarehouseRole = {
  owner: 'owner',
  observer: 'observer',
} as const

export type WarehouseRole = (typeof WarehouseRole)[keyof typeof WarehouseRole]

export type WarehouseWidth = Brand<number, 'WarehouseWidth'>
export type WarehouseHeight = Brand<number, 'WarehouseHeight'>

export type WarehouseSize = {
  width: WarehouseWidth
  height: WarehouseHeight
}

export type WarehouseSizeDto = {
  width: number
  height: number
}

export function fromWarehouseSizeDto(size: WarehouseSizeDto): WarehouseSize {
  return {
    width: makeBrand<number, 'WarehouseWidth'>(size.width),
    height: makeBrand<number, 'WarehouseHeight'>(size.height),
  }
}

export function toWarehouseSizeDto(size: WarehouseSize): WarehouseSizeDto {
  return { width: size.width, height: size.height }
}

export type WarehouseBase = {
  id: WarehouseId
  name: string
  status: WarehouseStatus
  size: WarehouseSize
}
