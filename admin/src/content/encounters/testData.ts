import { monsterDto } from "../monsters/testData"
import { placeDto } from "../world/testData"
import type { EncounterDto } from "./EncounterConverter"

export const encounterDto = (overrides: Partial<EncounterDto> = {}): EncounterDto => {
  const row = {
    placeId: 1,
    subPlace: 1,
    monsterId: "monster-1",
    minimumLevel: 1,
    maximumLevel: 1,
    minimumStars: 1,
    ...overrides,
  }
  return { ...row, id: `${row.placeId}:${row.subPlace ?? 0}:${row.monsterId}` }
}

export const encounterPlaces = [
  placeDto({
    id: 1,
    name: "中央平原",
    subPlaceNames: ["香茅綠地", "綠風草地", "白沙海灣", "眠獸洞穴"],
  }),
  placeDto({ id: 5, name: "黑暗沼澤", subPlaceNames: ["泥沼", "枯木林"] }),
  placeDto({ id: 20, name: "古代神殿", subPlaceNames: [] }),
]

export const encounterMonsters = [
  monsterDto(),
  monsterDto({ id: "monster-2", name: "沼澤蛙" }),
  monsterDto({ id: "monster-192", name: "流浪商人" }),
]

export const encounters = [
  encounterDto(),
  encounterDto({
    placeId: 1,
    subPlace: 2,
    monsterId: "monster-1",
    minimumLevel: 2,
    maximumLevel: 3,
  }),
  encounterDto({
    placeId: 5,
    subPlace: 1,
    monsterId: "monster-2",
    minimumLevel: 8,
    maximumLevel: 10,
    minimumStars: 2,
  }),
  encounterDto({ placeId: 0, subPlace: null, monsterId: "monster-192" }),
]
