import type { AreaDto, PlaceDto } from "./WorldConverter"

export const placeDto = (overrides: Partial<PlaceDto> = {}): PlaceDto => ({
  id: 1,
  name: "中央平原",
  subPlaceNames: ["香茅綠地", "綠風草地"],
  recommendedLevel: { minimum: 1, maximum: 10 },
  drops: [],
  ...overrides,
})

export const places = [
  placeDto({
    drops: [
      { itemId: "item-7", dropRarity: 40, minimumMonsterLevel: null, maximumMonsterLevel: null },
    ],
  }),
  placeDto({ id: 2, name: "灼熱荒漠", recommendedLevel: { minimum: 20, maximum: 30 } }),
  placeDto({ id: 3, name: "古代禁區" }),
]

export const firstStar = { levelBonus: 0, experienceMultiplier: 1, liberation: null }

export const areas: AreaDto[] = [
  {
    id: "central",
    name: "中央大陸",
    placeIds: [1],
    experienceMultiplier: 1.5,
    published: true,
    stars: [firstStar],
  },
  {
    id: "south",
    name: "南方大陸",
    placeIds: [2, 3],
    experienceMultiplier: 1,
    published: true,
    stars: [firstStar],
  },
]
