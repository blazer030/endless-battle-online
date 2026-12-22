import { expect, test } from "vitest"
import { ParseError } from "./parse"
import { WorldConverter } from "./worldData"

const plainDto = {
  id: 1,
  name: "中央平原",
  subPlaces: [
    {
      index: 1,
      name: "香茅綠地",
      monsters: [
        {
          monsterId: "monster-1",
          name: "史萊姆",
          minimumLevel: 1,
          maximumLevel: 1,
          frequency: "Common",
        },
      ],
    },
    {
      index: 2,
      name: "綠風草地",
      monsters: [
        {
          monsterId: "monster-9",
          name: "飛兔",
          minimumLevel: 4,
          maximumLevel: 6,
          frequency: "Rare",
        },
      ],
    },
  ],
  recommended: { minimum: 1, maximum: 10 },
  current: true,
  recommendation: "Recommended",
  monsters: [
    {
      monsterId: "monster-1",
      name: "史萊姆",
      minimumLevel: 1,
      maximumLevel: 1,
      frequency: "Common",
    },
    { monsterId: "monster-9", name: "飛兔", minimumLevel: 4, maximumLevel: 6, frequency: "Rare" },
  ],
}

const caveDto = {
  ...plainDto,
  id: 17,
  name: "廢棄洞窟",
  subPlaces: [],
  recommended: { minimum: 80, maximum: 120 },
  current: false,
  recommendation: "TooHard",
}

const starsDto = {
  selected: 2,
  unlocked: 3,
  levels: [
    { stars: 1, levelBonus: 0, experienceMultiplier: 1 },
    { stars: 2, levelBonus: 12, experienceMultiplier: 1.2 },
    { stars: 3, levelBonus: 26, experienceMultiplier: 1.4 },
    { stars: 4, levelBonus: 43, experienceMultiplier: 1.7 },
    { stars: 5, levelBonus: 63, experienceMultiplier: 2 },
  ],
}

const liberationDto = {
  stars: 4,
  title: "解放中央大陸・4 星",
  kills: [
    {
      monsterId: "monster-7",
      monsterName: "魔女",
      count: 30,
      minimumMonsterLevel: 46,
      placeName: "黑暗沼澤",
      progress: 12,
    },
    {
      monsterId: "monster-9",
      monsterName: "飛兔",
      count: 10,
      minimumMonsterLevel: null,
      placeName: "中央平原",
      progress: 10,
    },
  ],
  deliver: [{ itemId: "item-1", itemName: "藥草", quantity: 5, owned: 7 }],
  ready: false,
}

const areaDto = {
  id: "central",
  name: "中央大陸",
  stars: starsDto,
  liberation: liberationDto,
  places: [plainDto, caveDto],
}

const parseFailure = (value: unknown): ParseError => {
  try {
    WorldConverter.toVo(value)
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

test("WorldConverter_ConvertsTheArea", () => {
  const area = WorldConverter.toVo(areaDto)

  expect(area.id).toBe("central")
  expect(area.places[0]).toEqual(plainDto)
  expect(area.places[1].recommended).toEqual({ minimum: 80, maximum: 120 })
  expect(area.places[1].recommendation).toBe("TooHard")
})

test("WorldConverter_MissingMinimumNamesThePath", () => {
  const place = { ...plainDto, recommended: { maximum: 10 } }

  expect(parseFailure({ ...areaDto, places: [place] }).path).toBe(
    "area.places[0].recommended.minimum",
  )
})

test("WorldConverter_IgnoresAnUnknownFieldOnAPlace", () => {
  const area = WorldConverter.toVo({ ...areaDto, places: [{ ...plainDto, weather: "rain" }] })

  expect(area.places[0]).toEqual(plainDto)
  expect(area.places[0]).not.toHaveProperty("weather")
})

test("WorldConverter_RejectsAnUnknownMonsterFrequency", () => {
  const monsters = [
    {
      monsterId: "monster-1",
      name: "史萊姆",
      minimumLevel: 1,
      maximumLevel: 1,
      frequency: "Legendary",
    },
  ]
  const place = { ...plainDto, monsters }

  expect(parseFailure({ ...areaDto, places: [place] }).path).toBe(
    "area.places[0].monsters[0].frequency",
  )
})

// 大區的星數與解放任務，擊殺目標帶地點名
test("WorldConverter_KeepsTheStarsAndTheLiberation", () => {
  const area = WorldConverter.toVo(areaDto)

  expect(area.stars).toEqual(starsDto)
  expect(area.liberation).toEqual(liberationDto)
})

test("WorldConverter_AnAreaWithEveryStarLiberatedHasNoLiberation", () => {
  expect(WorldConverter.toVo({ ...areaDto, liberation: null }).liberation).toBeNull()
})
