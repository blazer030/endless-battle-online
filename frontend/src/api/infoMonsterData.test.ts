import { expect, test, vi } from "vitest"
import { createApiClient } from "./client"
import { ParseError } from "./parse"
import type { components } from "./schema"

type InfoMonstersDto = components["schemas"]["InfoMonstersResponse"]

const numbers = {
  healthPoints: 110,
  manaPoints: 11,
  physicalDamage: 22,
  magicDamage: 33,
  physicalArmor: 44,
  magicArmor: 55,
  strength: 66,
  intelligence: 77,
  agility: 88,
  spirit: 99,
  experience: 55,
  money: 23,
}

const dto: InfoMonstersDto = {
  areas: [{ id: "central", name: "中央大陸" }],
  places: [
    {
      id: 1,
      name: "中央平原",
      areaId: "central",
      subPlaces: ["香茅綠地"],
      stars: [1, 2, 3, 4, 5].map((stars) => ({ stars, minimumLevel: 1, maximumLevel: 5 })),
      drops: [
        {
          itemId: "item-1",
          itemName: "甲",
          denominator: 100,
          minimumMonsterLevel: 10,
          maximumMonsterLevel: null,
        },
      ],
    },
  ],
  monsters: [
    {
      id: "monster-1",
      name: "史萊姆",
      element: 2,
      elementName: "水",
      rarity: "Rare",
      placeId: 1,
      subPlaces: [],
      stars: [1, 2, 3, 4, 5].map((stars) => ({
        stars,
        minimumLevel: 3,
        maximumLevel: 4,
        minimum: numbers,
        maximum: { ...numbers, healthPoints: 116 },
        skills: [
          {
            id: "skill-1",
            name: "火球",
            rate: 15,
            level: 1,
            rows: [{ kind: "Effect", text: "魔法傷害 120%" }],
          },
        ],
        drops: [
          {
            itemId: "item-2",
            itemName: "乙",
            denominator: 3,
            minimumMonsterLevel: 10,
            maximumMonsterLevel: null,
          },
        ],
      })),
    },
  ],
}

const respondWith = (body: unknown) => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body))
  return { fetch, api: createApiClient({ fetch, onUnauthorized: () => {} }) }
}

test("getInfoMonsters_ConvertsTheResponse", async () => {
  const { fetch, api } = respondWith(dto)

  const data = await api.getInfoMonsters()

  expect(String(fetch.mock.calls[0][0])).toBe("/api/public/info/monsters")
  expect(data.areas).toEqual(dto.areas)
  expect(data.places).toMatchObject([{ id: 1, areaId: "central" }])
  expect(data.places[0].stars[4]).toEqual({ stars: 5, minimumLevel: 1, maximumLevel: 5 })
  expect(data.places[0].drops).toEqual(dto.places[0].drops)
  expect(data.monsters[0]).toMatchObject({
    name: "史萊姆",
    elementName: "水",
    rarity: "Rare",
    placeId: 1,
  })
  expect(data.monsters[0].stars).toHaveLength(5)
  expect(data.monsters[0].stars[0]).toMatchObject({
    minimumLevel: 3,
    maximumLevel: 4,
    minimum: numbers,
    maximum: { healthPoints: 116 },
    skills: [{ name: "火球", rate: 15, rows: [{ kind: "Effect", text: "魔法傷害 120%" }] }],
    drops: dto.monsters[0].stars[0].drops,
  })
})

const [monster] = dto.monsters
const [place] = dto.places

// 規格「An area with fewer than five star levels」「A monster met only from a higher star level」
test("getInfoMonsters_AcceptsTwoStarLevelsAndAMonsterMetOnlyAtTheSecond", async () => {
  const { api } = respondWith({
    ...dto,
    places: [{ ...place, stars: place.stars.slice(0, 2) }],
    monsters: [{ ...monster, stars: monster.stars.slice(1, 2) }],
  })

  const data = await api.getInfoMonsters()

  expect(data.places[0].stars.map(({ stars }) => stars)).toEqual([1, 2])
  expect(data.monsters[0].stars.map(({ stars }) => stars)).toEqual([2])
})

test.each<[string, InfoMonstersDto["places"][number]["stars"]]>([
  ["no star level", []],
  ["star levels that do not start at 1", place.stars.slice(1)],
  ["more than five star levels", [...place.stars, { ...place.stars[0], stars: 6 }]],
])("getInfoMonsters rejects a place with %s", async (_, stars) => {
  const { api } = respondWith({ ...dto, places: [{ ...place, stars }] })

  const error = await api.getInfoMonsters().catch((reason: unknown) => reason)

  expect(error).toBeInstanceOf(ParseError)
  expect((error as ParseError).path).toBe("monsters.places[0].stars")
})

// 怪物的星數要連續到地點的最高星，placeId 要找得到地點，對不上就不能用
test.each<[string, unknown, string]>([
  ["an unknown rarity", { ...monster, rarity: "Shiny" }, "monsters.monsters[0].rarity"],
  [
    "star levels out of order",
    { ...monster, stars: monster.stars.toReversed() },
    "monsters.monsters[0].stars",
  ],
  [
    "a missing star level",
    { ...monster, stars: monster.stars.slice(0, 4) },
    "monsters.monsters[0].stars",
  ],
  [
    "a gap in the star levels",
    { ...monster, stars: monster.stars.filter(({ stars }) => stars !== 3) },
    "monsters.monsters[0].stars",
  ],
  [
    "star levels that start below 1",
    { ...monster, stars: [{ ...monster.stars[0], stars: 0 }, ...monster.stars] },
    "monsters.monsters[0].stars",
  ],
  ["no star level", { ...monster, stars: [] }, "monsters.monsters[0].stars"],
  ["a place that is not listed", { ...monster, placeId: 9 }, "monsters.monsters[0].placeId"],
])("getInfoMonsters rejects %s", async (_, changed, path) => {
  const { api } = respondWith({ ...dto, monsters: [changed] })

  const error = await api.getInfoMonsters().catch((reason: unknown) => reason)

  expect(error).toBeInstanceOf(ParseError)
  expect((error as ParseError).path).toBe(path)
})
