import { expect, test } from "vitest"
import {
  CharacterConverter,
  CreateCharacterConverter,
  StatBreakdownConverter,
  type CharacterDto,
} from "./characterData"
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
  birth: 1,
  jobId: "job-6",
  jobName: "戰士",
  dominantAttackKind: "Physical",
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
    physicalCriticalDamage: 150,
    magicCriticalDamage: 130,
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
  jobProficiency: [{ jobId: "job-6", proficiency: 40 }],
  settings: {
    potionHealthPointsPercent: 30,
    potionManaPointsPercent: 25,
    restHealthPointsPercent: 20,
    restManaPointsPercent: -1,
    escapeHealthPointsPercent: 10,
    healthPotionItemId: "item-226",
    manaPotionItemId: null,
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
  expect(character.jobProficiency).toEqual([{ jobId: "job-6", proficiency: 40 }])
  expect(character.settings).toEqual(characterDto.settings)
})

// 規格 game-api-contract「The character reports its dominant attack kind」
test("CharacterConverter_KeepsTheDominantAttackKind", () => {
  expect(
    CharacterConverter.toVo({ ...characterDto, dominantAttackKind: "Magic" }).dominantAttackKind,
  ).toBe("Magic")
  expect(() => CharacterConverter.toVo({ ...characterDto, dominantAttackKind: "Both" })).toThrow(
    ParseError,
  )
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

// 規格「Creation choices」：建角只送名字、性別、出身、職業，沒有屬性、不再配點
test("CreateCharacterConverter_SendsNoAllocation", () => {
  expect(
    CreateCharacterConverter.toDto({ name: "墨客", sex: 1, birth: 1, jobId: "job-6" }),
  ).toEqual({ name: "墨客", sex: 1, birth: 1, jobId: "job-6" })
})

// 規格 job-mastery-rewards「Stat breakdown reports how every value is built」：前端只排版，不重算
test("StatBreakdownConverter_ConvertsTheWholeResponse", () => {
  const strength = {
    target: "Strength",
    terms: [],
    base: 340,
    equipment: 21,
    jobFlat: 0,
    proficiencyFlat: 30,
    subtotal: 391,
    jobPercent: 10,
    proficiencyPercent: 0,
    value: 430,
    floored: false,
  }
  const hit = {
    ...strength,
    target: "Hit",
    terms: [
      { stat: "strength", value: 430, weight: 0.3, product: 129 },
      { stat: "agility", value: 171, weight: 0.7, product: 119.7 },
    ],
    base: 249,
    equipment: 0,
    proficiencyFlat: 0,
    subtotal: 249,
    jobPercent: 0,
    value: 249,
  }
  const physicalDamage = {
    terms: [
      { stat: "strength", value: 430, weight: 1.2, product: 516 },
      { stat: "agility", value: 171, weight: 0.4, product: 68.4 },
    ],
    baseDamage: 584.4,
    equipmentAttack: 30,
    maximum: 760,
    stability: 75,
    minimum: 570,
  }

  const breakdown = StatBreakdownConverter.toVo({
    values: [strength, hit],
    physicalDamage,
    magicDamage: null,
  })

  expect(breakdown.values).toEqual([strength, hit])
  expect(breakdown.physicalDamage).toEqual(physicalDamage)
  expect(breakdown.magicDamage).toBeNull()
})

test("StatBreakdownConverter_RejectsAnUnknownTermStat", () => {
  expect(() =>
    StatBreakdownConverter.toVo({
      values: [
        {
          target: "Hit",
          terms: [{ stat: "luck", value: 10, weight: 1, product: 10 }],
          base: 0,
          equipment: 0,
          jobFlat: 0,
          proficiencyFlat: 0,
          jobPercent: 0,
          proficiencyPercent: 0,
          value: 0,
        },
      ],
      physicalDamage: null,
      magicDamage: null,
    }),
  ).toThrow("statBreakdown.values[0].terms[0].stat")
})
