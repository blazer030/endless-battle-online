import { expect, test } from "vitest"
import { CharacterConverter, CreateCharacterConverter, type CharacterDto } from "./characterData"
import { ParseError } from "./parse"

const characterDto: CharacterDto = {
  name: "墨客",
  level: 3,
  experience: 120,
  nextLevelExperience: 3300,
  money: 2000,
  healthPoints: 300,
  manaPoints: 80,
  sex: 2,
  element: 3,
  birth: 1,
  jobId: "job-6",
  jobName: "戰士",
  stats: {
    strength: 15,
    intelligence: 12,
    agility: 11,
    spirit: 10,
    physicalDamage: 23,
    magicDamage: 12,
    physicalArmor: 10,
    magicArmor: 10,
    hit: 11,
    evasion: 11,
    physicalCritical: 0,
    magicCritical: 0,
    physicalCriticalResistance: 0,
    magicCriticalResistance: 0,
    magicResistance: 0,
    statusResistance: 0,
    maxHealthPoints: 375,
    maxManaPoints: 91,
  },
  baseStats: {
    strength: 14,
    intelligence: 12,
    agility: 11,
    spirit: 10,
  },
  baseMaxHealthPoints: 412,
  baseMaxManaPoints: 97,
  placeId: 1,
  placeName: "中央平原",
  subPlace: null,
  subPlaceName: null,
  areaName: "中央大陸",
  jobProficiency: [{ jobId: "job-6", proficiency: 40, skillPoints: 2 }],
  settings: {
    potionHealthPointsPercent: 30,
    potionManaPointsPercent: -1,
    restHealthPointsPercent: 20,
    restManaPointsPercent: -1,
    escapeHealthPointsPercent: 10,
  },
}

const parseFailure = (value: unknown): ParseError => {
  try {
    CharacterConverter.toVo(value)
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

test("CharacterConverter_ConvertsTheWholeResponse", () => {
  const character = CharacterConverter.toVo(characterDto)

  expect(character.experience).toBe(120)
  expect(character.nextLevelExperience).toBe(3300)
  expect(character.healthPoints).toBe(300)
  expect(character.manaPoints).toBe(80)
  expect(character.subPlace).toBeNull()
  expect(character.stats.physicalDamage).toBe(23)
  expect(character.stats.maxManaPoints).toBe(91)
  expect(character.baseStats.spirit).toBe(10)
  expect([character.baseMaxHealthPoints, character.baseMaxManaPoints]).toEqual([412, 97])
  expect(character.jobProficiency).toEqual([{ jobId: "job-6", proficiency: 40, skillPoints: 2 }])
  expect(character.settings).toEqual(characterDto.settings)
})

test("CharacterConverter_MissingStrengthNamesThePath", () => {
  const stats: Record<string, unknown> = { ...characterDto.stats }
  delete stats.strength

  expect(parseFailure({ ...characterDto, stats }).path).toBe("character.stats.strength")
})

// 舊伺服器還帶 attack 時不讀進設定
test("CharacterConverter_SettingsDropAnAttackField", () => {
  const settings = { ...characterDto.settings, attack: "Magic" }

  const character = CharacterConverter.toVo({ ...characterDto, settings })

  expect(character.settings).not.toHaveProperty("attack")
})

test("CharacterConverter_IgnoresUnknownFields", () => {
  const character = CharacterConverter.toVo({ ...characterDto, hp: 1, title: "新手" })

  expect(character).not.toHaveProperty("hp")
  expect(character).not.toHaveProperty("title")
  expect(character.healthPoints).toBe(300)
})

// 規格「Creation choices」：建角只送名字、性別、屬性、出身、職業，不再配點
test("CreateCharacterConverter_SendsNoAllocation", () => {
  expect(
    CreateCharacterConverter.toDto({ name: "墨客", sex: 1, element: 3, birth: 1, jobId: "job-6" }),
  ).toEqual({ name: "墨客", sex: 1, element: 3, birth: 1, jobId: "job-6" })
})
