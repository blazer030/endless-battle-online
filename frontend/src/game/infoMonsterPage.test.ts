import { describe, expect, test } from "vitest"
import { makeInfoMonster, makeInfoMonsterStar, makeInfoMonsters } from "../test/fixtures"
import {
  chanceText,
  dropRows,
  monsterStatRows,
  placeBlocks,
  placeLine,
  resolveMonsterRoute,
  skillEntries,
} from "./infoMonsterPage"
import type { MonsterRoute } from "./infoPath"

const data = makeInfoMonsters()
const [plain] = data.places
const route = (overrides: Partial<MonsterRoute> = {}): MonsterRoute => ({
  section: "monsters",
  area: null,
  stars: 1,
  monsterId: null,
  ...overrides,
})

describe("the places of the list", () => {
  const names = (areaId: string, search = "") =>
    placeBlocks(data, { areaId, search, stars: 1 }).map((block) => [
      block.name,
      block.monsters.map((monster) => monster.name),
    ])

  test("are those of the selected area", () => {
    expect(names("magic")).toEqual([["魔法森林", ["冰龍"]]])
  })

  test("with search text hold the matching monsters of every area", () => {
    expect(names("magic", "龍")).toEqual([
      ["中央平原", ["火龍"]],
      ["魔法森林", ["冰龍"]],
    ])
    expect(names("central", " 史萊姆王 ")).toEqual([["中央平原", ["史萊姆王"]]])
    expect(names("central", "不存在")).toEqual([])
  })

  // 規格「A place heading and a card」的例子表
  test.each([
    [1, "Lv 1～5", "Lv 2"],
    [2, "Lv 13～17", "Lv 14"],
  ])("at star level %i read %s and %s", (stars, placeLevels, monsterLevels) => {
    const [block] = placeBlocks(data, { areaId: "central", search: "", stars })

    expect(block).toMatchObject({ levels: placeLevels, subPlaces: "香茅綠地、綠風草地" })
    expect(block.monsters[2]).toMatchObject({
      name: "史萊姆王",
      levels: monsterLevels,
      element: "水屬性",
      isRare: true,
    })
    expect(block.monsters[0].isRare).toBe(false)
  })
})

test("the stats are ranges, or one number when both ends are equal", () => {
  const star = makeInfoMonsterStar({
    minimum: { healthPoints: 1198, manaPoints: 10, experience: 1446 },
    maximum: { healthPoints: 1198, manaPoints: 11, experience: 1519 },
  })

  const rows = monsterStatRows(star)

  expect(rows.map(({ label }) => label)).toEqual([
    "HP",
    "SP",
    "物理傷害",
    "魔法傷害",
    "物理護甲",
    "魔法護甲",
    "力量",
    "智力",
    "敏捷",
    "精神",
    "經驗",
    "金錢",
  ])
  expect(rows.map(({ text }) => text)).toEqual([
    "1,198",
    "10～11",
    "20",
    "21",
    "30",
    "31",
    "40",
    "41",
    "42",
    "43",
    "1,446～1,519",
    "20",
  ])
})

// 規格「Where the monster is met」的例子表
test.each([
  [[], "中央平原"],
  [["香茅綠地"], "中央平原　香茅綠地"],
  [["香茅綠地", "綠風草地"], "中央平原　香茅綠地、綠風草地"],
])("met in %j reads %s", (subPlaces, line) => {
  expect(placeLine(makeInfoMonster({ subPlaces }), plain)).toBe(line)
})

test("a skill shows only its effect rows", () => {
  const skill = {
    id: "skill-1",
    name: "火球",
    rate: 15,
    level: 1,
    rows: [
      { kind: "Trigger", text: "機率 40%" },
      { kind: "Effect", text: "魔法傷害 120%" },
      { kind: "Effect", text: "對手中毒" },
    ],
  } as const

  expect(skillEntries(makeInfoMonsterStar({ skills: [skill] }))).toEqual([
    { id: "skill-1", name: "火球", rate: "發動率 15%", effects: ["魔法傷害 120%", "對手中毒"] },
  ])
})

describe("the drops", () => {
  const own = (
    itemName: string,
    denominator: number,
    minimum: number | null = null,
    maximum: number | null = null,
  ) => ({
    itemId: itemName,
    itemName,
    denominator,
    minimumMonsterLevel: minimum,
    maximumMonsterLevel: maximum,
  })
  const texts = (...parameters: Parameters<typeof dropRows>) =>
    dropRows(...parameters).map(({ name, chance }) => `${name} ${chance}`)

  // 規格「Drops are merged and ordered」
  test("of the monster and its place are ordered from the highest chance", () => {
    const place = {
      ...plain,
      drops: [
        { itemId: "乙", itemName: "乙", denominator: 3 },
        { itemId: "丙", itemName: "丙", denominator: 100 },
      ],
    }

    expect(
      texts(makeInfoMonster({ drops: [own("甲", 100)] }), place, makeInfoMonsterStar()),
    ).toEqual(["乙 33.3%", "甲 1%", "丙 1%"])
  })

  // 規格「A drop outside the level range is left out」；範圍只要碰到就列
  test.each([
    [3, 4, []],
    [9, 10, ["丁 1%"]],
    [15, 16, ["丁 1%"]],
    [20, 21, ["丁 1%"]],
    [21, 22, []],
  ])("limited to levels 10 to 20, met at %i to %i", (minimumLevel, maximumLevel, expected) => {
    const star = makeInfoMonsterStar({ minimumLevel, maximumLevel })

    expect(texts(makeInfoMonster({ drops: [own("丁", 100, 10, 20)] }), plain, star)).toEqual(
      expected,
    )
  })
})

// 規格「Writing a chance」的例子表
test.each([
  [1, "100%"],
  [3, "33.3%"],
  [100, "1%"],
  [129, "0.78%"],
  [1296, "0.077%"],
])("a denominator of %i is a chance of %s", (denominator, text) => {
  expect(chanceText(denominator)).toBe(text)
})

describe("an address resolved against the data", () => {
  test.each<[string, Partial<MonsterRoute>, Partial<MonsterRoute>]>([
    ["the first area is the default", { area: "central" }, {}],
    ["another area is kept", { area: "magic", stars: 5 }, { area: "magic", stars: 5 }],
    ["an unknown area", { area: "nowhere" }, {}],
    [
      "a monster without an area",
      { monsterId: "monster-2" },
      { monsterId: "monster-2", area: "magic" },
    ],
    [
      "a monster of the first area",
      { monsterId: "monster-1", stars: 3 },
      { monsterId: "monster-1", stars: 3 },
    ],
    [
      "a monster under another area",
      { monsterId: "monster-1", area: "magic" },
      { monsterId: "monster-1", area: "magic" },
    ],
    [
      "a monster under an unknown area",
      { monsterId: "monster-2", area: "nowhere" },
      { monsterId: "monster-2", area: "magic" },
    ],
    [
      "an unknown monster",
      { monsterId: "monster-999", stars: 3, area: "magic" },
      { stars: 3, area: "magic" },
    ],
  ])("%s", (_, given, expected) => {
    expect(resolveMonsterRoute(data, route(given), false)).toEqual(route(expected))
  })

  test("the area is not completed over a list that is already there", () => {
    const opened = route({ monsterId: "monster-2" })

    expect(resolveMonsterRoute(data, opened, true)).toEqual(opened)
  })
})
