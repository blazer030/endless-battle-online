import {
  BattleSimulationVo,
  statusKinds,
  type BattleSnapshot,
  type BattleStatus,
  type CombatRatings,
  type SideSnapshot,
  type SimulatedSide,
} from "../game/battleSimulation"
import { toEvent } from "./adventureData"
import { toBaseStats } from "./characterData"
import {
  parseArray,
  parseBoolean,
  parseNullableNumber,
  parseNumber,
  parseObject,
  parseOneOf,
  ParseError,
  parseString,
} from "./parse"

const toRatings = (value: unknown, path: string): CombatRatings => {
  const dto = parseObject(value, path)
  const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  const nullable = (key: string) => parseNullableNumber(dto[key], `${path}.${key}`)
  return {
    physicalDamage: nullable("physicalDamage"),
    magicDamage: nullable("magicDamage"),
    physicalArmor: number("physicalArmor"),
    magicArmor: number("magicArmor"),
    physicalCritical: number("physicalCritical"),
    magicCritical: number("magicCritical"),
    physicalCriticalResistance: number("physicalCriticalResistance"),
    magicCriticalResistance: number("magicCriticalResistance"),
    physicalCriticalDamage: number("physicalCriticalDamage"),
    magicCriticalDamage: number("magicCriticalDamage"),
    hit: number("hit"),
    evasion: number("evasion"),
    magicResistance: number("magicResistance"),
    statusResistance: number("statusResistance"),
    armorPenetration: number("armorPenetration"),
    stability: number("stability"),
  }
}

const toStatus = (value: unknown, path: string): BattleStatus => {
  const dto = parseObject(value, path)
  return {
    skillId: parseString(dto.skillId, `${path}.skillId`),
    skillName: parseString(dto.skillName, `${path}.skillName`),
    kind: parseOneOf(dto.kind, statusKinds, `${path}.kind`),
    remainingRounds: parseNullableNumber(dto.remainingRounds, `${path}.remainingRounds`),
    untilNextHit: parseBoolean(dto.untilNextHit, `${path}.untilNextHit`),
    stacks: parseNullableNumber(dto.stacks, `${path}.stacks`),
    effects: parseArray(dto.effects, `${path}.effects`, parseString),
    added: parseBoolean(dto.added, `${path}.added`),
  }
}

const toSideSnapshot = (value: unknown, path: string): SideSnapshot => {
  const dto = parseObject(value, path)
  const number = (key: string) => parseNumber(dto[key], `${path}.${key}`)
  return {
    healthPoints: number("healthPoints"),
    maxHealthPoints: number("maxHealthPoints"),
    manaPoints: number("manaPoints"),
    maxManaPoints: number("maxManaPoints"),
    defenceElement: number("defenceElement"),
    ratings: toRatings(dto.ratings, `${path}.ratings`),
    statuses: parseArray(dto.statuses, `${path}.statuses`, toStatus),
  }
}

const toSnapshot = (value: unknown, path: string): BattleSnapshot => {
  const dto = parseObject(value, path)
  return {
    player: toSideSnapshot(dto.player, `${path}.player`),
    monster: toSideSnapshot(dto.monster, `${path}.monster`),
  }
}

const toSide = (value: unknown, path: string): SimulatedSide => {
  const dto = parseObject(value, path)
  return {
    ...toBaseStats(dto, path),
    name: parseString(dto.name, `${path}.name`),
    level: parseNumber(dto.level, `${path}.level`),
    element: parseNumber(dto.element, `${path}.element`),
    entryRatings: toRatings(dto.entryRatings, `${path}.entryRatings`),
  }
}

export const BattleSimulationConverter = {
  toVo: (value: unknown): BattleSimulationVo => {
    const path = "simulation"
    const dto = parseObject(value, path)
    const events = parseArray(dto.events, `${path}.events`, toEvent)
    const snapshots = parseArray(dto.snapshots, `${path}.snapshots`, toSnapshot)
    if (events.length !== snapshots.length)
      throw new ParseError(`${path}.snapshots`, "跟 events 一樣多筆")
    return BattleSimulationVo.create({
      placeId: parseNumber(dto.placeId, `${path}.placeId`),
      subPlace: parseNullableNumber(dto.subPlace, `${path}.subPlace`),
      stars: parseNumber(dto.stars, `${path}.stars`),
      player: toSide(dto.player, `${path}.player`),
      monster: toSide(dto.monster, `${path}.monster`),
      events,
      entry: toSnapshot(dto.entry, `${path}.entry`),
      snapshots,
    })
  },
}
