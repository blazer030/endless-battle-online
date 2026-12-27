import { describe, expect, test } from "vitest"
import {
  levelsPerStar,
  makeInfoMonster,
  makeInfoMonsterStar,
  makeInfoMonsters,
} from "../test/fixtures"
import {
  chanceText,
  dropRows,
  monsterStatRows,
  placeBlocks,
  placeLine,
  resolveMonsterRoute,
  skillEntries,
  starLevels,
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

// 第一個大區只有 2 級星數；魔法王國有 5 級，冰龍 3 星起才遇得到
const uneven = makeInfoMonsters({
  places: [
    { ...plain, stars: levelsPerStar(1, 5, [1, 2]) },
    data.places[1],
    { ...data.places[1], id: 3, name: "魔法高塔" },
  ],
  monsters: [
    makeInfoMonster({ stars: levelsPerStar(1, 2, [1, 2]).map(makeInfoMonsterStar) }),
    makeInfoMonster({
      id: "monster-2",
      name: "冰龍",
      placeId: 2,
      stars: levelsPerStar(21, 22, [3, 4, 5]).map(makeInfoMonsterStar),
    }),
    makeInfoMonster({ id: "monster-4", name: "雪怪", placeId: 3 }),
  ],
})

// 規格「An area with fewer than five star levels」；有搜尋文字時不看大區，到最多級的那個
test.each([
  ["central", "", [1, 2]],
  ["magic", "", [1, 2, 3, 4, 5]],
  ["central", "龍", [1, 2, 3, 4, 5]],
])("the star levels of %s with the search %j", (areaId, search, expected) => {
  expect(starLevels(uneven, areaId, search)).toEqual(expected)
})

// 規格「A monster met only from a higher star level」「A place with nothing to meet at the star level」
test.each([
  [2, "", [["魔法高塔", ["雪怪"]]]],
  [
    3,
    "",
    [
      ["魔法森林", ["冰龍"]],
      ["魔法高塔", ["雪怪"]],
    ],
  ],
])("at star level %i with the search %j the list has %j", (stars, search, expected) => {
  const blocks = placeBlocks(uneven, { areaId: "magic", search, stars })

  expect(blocks.map(({ name, monsters }) => [name, monsters.map((card) => card.name)])).toEqual(
    expected,
  )
})

// 規格「Searching finds a monster of a higher star level」「Searching finds a monster that stops at a lower star level」
test.each([
  [1, "冰龍", "魔法森林", "Lv 21～25", "Lv 45～46", "3 星起"],
  [3, "冰龍", "魔法森林", "Lv 45～49", "Lv 45～46", null],
  [4, "史萊姆", "中央平原", "Lv 1～5", "Lv 1～2", "1～2 星"],
])(
  "at star level %i a search for %s lists it",
  (stars, search, place, placeLevels, levels, starsMark) => {
    const [block, ...others] = placeBlocks(uneven, { areaId: "central", search, stars })

    expect(others).toEqual([])
    expect(block).toMatchObject({ name: place, levels: placeLevels })
    expect(block.monsters).toMatchObject([{ name: search, levels, starsMark }])
  },
)

test("a monster of a single star level is marked with that one", () => {
  const oneStar = makeInfoMonsters({
    places: [{ ...plain, stars: levelsPerStar(1, 5, [1]) }, data.places[1]],
    monsters: [makeInfoMonster({ stars: levelsPerStar(1, 2, [1]).map(makeInfoMonsterStar) })],
  })

  const [block] = placeBlocks(oneStar, { areaId: "central", search: "史萊姆", stars: 2 })

  expect(block.monsters[0].starsMark).toBe("1 星")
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
      drops: [own("乙", 3), own("丙", 100)],
    }

    expect(
      texts(makeInfoMonster({ drops: [own("甲", 100)] }), place, makeInfoMonsterStar()),
    ).toEqual(["乙 33.3%", "甲 1%", "丙 1%"])
  })

  // 規格「A drop outside the level range is left out」「A place drop limited by monster level」；範圍只要碰到就列
  test.each([
    [3, 4, []],
    [9, 10, ["丁 1%"]],
    [15, 16, ["丁 1%"]],
    [20, 21, ["丁 1%"]],
    [21, 22, []],
  ])("limited to levels 10 to 20, met at %i to %i", (minimumLevel, maximumLevel, expected) => {
    const star = makeInfoMonsterStar({ minimumLevel, maximumLevel })

    const limited = [own("丁", 100, 10, 20)]
    expect(texts(makeInfoMonster({ drops: limited }), plain, star)).toEqual(expected)
    expect(texts(makeInfoMonster(), { ...plain, drops: limited }, star)).toEqual(expected)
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
      { monsterId: "monster-1", stars: 3, area: "central" },
    ],
    [
      "a monster under the first area",
      { monsterId: "monster-2", area: "central" },
      { monsterId: "monster-2", area: "central" },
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

  // 規格「A star level the area does not have」「Opening a monster that is not met at the selected star level」
  test.each<[string, Partial<MonsterRoute>, number]>([
    ["a star level the first area lacks", { stars: 4 }, 1],
    ["a star level another area has", { area: "magic", stars: 4 }, 4],
    ["a monster not met at the star level", { monsterId: "monster-2", area: "magic" }, 3],
    ["a monster met at the star level", { monsterId: "monster-2", area: "magic", stars: 4 }, 4],
    ["a monster from an area with more star levels", { monsterId: "monster-2", stars: 4 }, 4],
  ])("%s", (_, given, stars) => {
    expect(resolveMonsterRoute(uneven, route(given), true).stars).toBe(stars)
  })

  // 規格「A detail opened from a search keeps the list's area」
  test("a monster opened over the list of the first area keeps that area", () => {
    expect(resolveMonsterRoute(data, route({ monsterId: "monster-2" }), true)).toEqual(
      route({ monsterId: "monster-2", area: "central" }),
    )
  })
})
