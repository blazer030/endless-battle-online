import { expect, test, vi } from "vitest"
import { emptyBonus } from "../test/fixtures"
import { createApiClient } from "./client"
import { ParseError } from "./parse"
import type { components } from "./schema"

type InfoItemDto = components["schemas"]["InfoItemResponse"]

const bonus: InfoItemDto["bonus"] = {
  strength: 0,
  intelligence: 0,
  agility: 0,
  spirit: 0,
  physicalAttack: 15,
  magicAttack: 0,
  physicalArmor: 0,
  magicArmor: 0,
  armorPenetration: 0,
  maxHealthPoints: 0,
  hit: 0,
  evasion: 0,
  physicalCritical: 0,
  magicCritical: 0,
  physicalCriticalResistance: 0,
  magicCriticalResistance: 0,
  magicResistance: 0,
  statusResistance: 0,
}

const sword: InfoItemDto = {
  id: "item-1",
  name: "鐵劍",
  category: "Weapon",
  price: 200,
  sellPrice: 100,
  bonus,
  requires: { strength: 20, intelligence: 0, agility: 0, spirit: 0 },
  holes: 1,
  refineMax: 3,
  supplyHealthPoints: 0,
  supplyManaPoints: 0,
  consumable: "None",
  amount: 0,
  elixir: null,
  stone: null,
  refineLevel: null,
  refineRanges: [],
  eggPlaceName: null,
  weaponSkill: {
    skillId: "skill-1",
    name: "火球",
    level: 2,
    rate: 10,
    rows: [{ kind: "Effect", text: "造成 120% 魔法傷害" }],
  },
  sources: {
    shop: { level: 3, price: 200 },
    monsterDrops: [
      {
        monsterId: "monster-1",
        monsterName: "史萊姆",
        placeName: "中央平原",
        denominator: 3,
        stars: null,
      },
      {
        monsterId: "monster-2",
        monsterName: "野狼",
        placeName: "中央平原",
        denominator: 4,
        stars: [1, 2],
      },
    ],
    placeDrops: [
      {
        placeId: 1,
        placeName: "中央平原",
        areaId: "central",
        areaName: "中央大陸",
        denominator: 100,
      },
    ],
    recipes: [
      {
        id: "recipe-1",
        resultQuantity: 1,
        successRate: 80,
        cost: 1000,
        materials: [{ itemId: "item-2", quantity: 2 }],
        requiredMissionTitle: "鐵匠的請託",
      },
    ],
    honour: [{ quantity: 1, cost: [{ itemId: "item-2", quantity: 13 }] }],
    boxes: ["item-2"],
    unreleasedDrop: false,
  },
  usedIn: ["item-2"],
}

const other: InfoItemDto = {
  ...sword,
  id: "item-2",
  name: "雜物",
  category: "Medal",
  sellPrice: null,
  weaponSkill: null,
  elixir: { kind: "Experience", multiplier: 1.5, seconds: 7200 },
  stone: { kind: null, random: true, fixed: bonus, minimum: bonus, maximum: bonus },
  refineLevel: 2,
  refineRanges: [{ stat: "physicalArmor", minimum: 2, maximum: 4 }],
  eggPlaceName: "中央平原",
  sources: {
    shop: null,
    monsterDrops: [],
    placeDrops: [],
    recipes: [],
    honour: [],
    boxes: [],
    unreleasedDrop: true,
  },
  usedIn: [],
}

const respondWith = (body: unknown) => {
  const fetch = vi.fn<typeof globalThis.fetch>(async () => Response.json(body))
  return { fetch, api: createApiClient({ fetch, onUnauthorized: () => {} }) }
}

test("getInfoItems_ConvertsTheResponse", async () => {
  const { fetch, api } = respondWith({ items: [sword, other] })

  const [first, second] = await api.getInfoItems()

  expect(String(fetch.mock.calls[0][0])).toBe("/api/public/info/items")
  expect(first).toMatchObject({
    id: "item-1",
    name: "鐵劍",
    category: "Weapon",
    sellPrice: 100,
    bonus: { ...emptyBonus, attack: 15 },
    requires: sword.requires,
    holes: 1,
    refineMax: 3,
    elixir: null,
    stone: null,
    weaponSkill: { name: "火球", level: 2, rate: 10, rows: sword.weaponSkill?.rows },
    usedIn: ["item-2"],
  })
  expect(first.sources).toMatchObject({
    shop: { level: 3, price: 200 },
    monsterDrops: sword.sources.monsterDrops,
    placeDrops: [{ placeName: "中央平原", areaId: "central", areaName: "中央大陸" }],
    recipes: sword.sources.recipes,
    honour: sword.sources.honour,
    boxes: ["item-2"],
    unreleasedDrop: false,
  })
  expect(second).toMatchObject({
    sellPrice: null,
    weaponSkill: null,
    elixir: { kind: "Experience", multiplier: 1.5, seconds: 7200 },
    stone: { kind: null, random: true, minimum: { attack: 15 } },
    refineRanges: [{ stat: "defense", minimum: 2, maximum: 4 }],
    eggPlaceName: "中央平原",
    sources: { shop: null, unreleasedDrop: true },
  })
})

test.each<[string, unknown, string]>([
  ["an unknown category", { ...sword, category: "Toy" }, "items.items[0].category"],
  // 名稱與圖都從同一份清單查
  ["an item that is not listed", { ...sword, usedIn: ["item-9"] }, "items.items[0]"],
])("getInfoItems rejects %s", async (_, changed, path) => {
  const { api } = respondWith({ items: [changed, other] })

  const error = await api.getInfoItems().catch((reason: unknown) => reason)

  expect(error).toBeInstanceOf(ParseError)
  expect((error as ParseError).path).toBe(path)
})
