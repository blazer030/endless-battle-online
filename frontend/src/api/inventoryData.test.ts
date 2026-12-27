import { expect, test } from "vitest"
import { InventoryVo } from "../game/inventory"
import {
  emptyBonus,
  makeCharacter,
  makeInventory,
  makeItem,
  makeSummary,
  oneStar,
} from "../test/fixtures"
import { InventoryConverter, ItemUseConverter, toStatBonus } from "./inventoryData"
import { ParseError } from "./parse"
import { asApiDto } from "../test/apiDto"

// 回應本體就是 JSON：Vo 序列化後換成 API 的欄位名稱，當成 DTO
const asDto = asApiDto

const sword = makeItem({
  inventoryId: 7,
  refineLevel: 2,
  holes: 2,
  sockets: [
    {
      hole: 1,
      stoneId: "attack-stone",
      stoneName: "攻擊魔石",
      kind: null,
      rolled: { ...makeItem().refineBonus, attack: 5 },
    },
  ],
  weaponSkill: { skillId: "burst", name: "爆氣", level: 2, rate: 15 },
  contentOrder: 3,
})
const supply = makeItem({
  inventoryId: 8,
  itemId: "test-supply",
  name: "測試補給藥劑",
  category: "Consumable",
  consumable: "Supply",
  quantity: 20,
  supplyHealthPoints: 50,
  supplyManaPoints: 25,
})
const elixir = makeItem({
  inventoryId: 9,
  itemId: "test-exp-elixir",
  category: "Consumable",
  consumable: "Elixir",
  elixir: { kind: "Experience", multiplier: 1.5, seconds: 3600 },
})
const randomStone = makeItem({
  inventoryId: 10,
  itemId: "test-random-stone",
  category: "Stone",
  stone: {
    kind: null,
    random: true,
    fixed: makeItem().refineBonus,
    minimum: { ...makeItem().refineBonus, attack: 1 },
    maximum: { ...makeItem().refineBonus, attack: 5 },
  },
})
const refineStone = makeItem({
  inventoryId: 11,
  itemId: "test-refine-stone",
  category: "RefineStone",
  refineStoneLevel: 1,
  refineRanges: [
    { stat: "attack", minimum: 1, maximum: 2 },
    { stat: "defense", minimum: 1, maximum: 2 },
  ],
})
const key = makeItem({
  inventoryId: 12,
  itemId: "test-key",
  category: "Key",
})
const egg = makeItem({
  inventoryId: 13,
  itemId: "test-pet-egg",
  category: "Consumable",
  consumable: "PetEgg",
  eggPlaceName: "測試平原",
})
const inventory = makeInventory([sword, supply, elixir, randomStone, refineStone, key, egg], {
  equipment: [
    { slot: "Weapon", quantity: 1, item: sword, active: false },
    { slot: "Supply", quantity: 5, item: supply, active: true },
  ],
  jobBonuses: [
    { target: "Strength", kind: "Percent", value: 10 },
    { target: "Evasion", kind: "Flat", value: -30 },
  ],
  proficiencyLevelBonuses: [{ target: "Strength", kind: "Flat", value: 10 }],
})
const inventoryDto = asDto(inventory)

const parseFailure = (convert: () => unknown) => {
  try {
    convert()
  } catch (error) {
    if (error instanceof ParseError) return error
    throw error
  }
  throw new Error("沒有丟出 ParseError")
}

test("InventoryConverter_ConvertsTheWholeResponse", () => {
  const converted = InventoryConverter.toVo(inventoryDto)

  expect(converted).toBeInstanceOf(InventoryVo)
  expect(converted).toEqual(inventory)
})

// 規格 region-eggs：背包裡的蛋帶它的地點名，其他道具是 null
test("InventoryConverter_KeepsTheEggPlace", () => {
  const bag = InventoryConverter.toVo(inventoryDto).bag.flatMap((category) => category.items)

  expect(bag.find((item) => item.itemId === "test-pet-egg")?.eggPlaceName).toBe("測試平原")
  expect(bag.find((item) => item.itemId === "test-supply")?.eggPlaceName).toBeNull()
})

test("InventoryConverter_MissingSupplyAmountNamesThePath", () => {
  const dto = asDto(inventoryDto)
  const consumables = (dto.bag as { category: string; items: Record<string, unknown>[] }[]).find(
    (entry) => entry.category === "Consumable",
  )!
  delete consumables.items[0].supplyHealthPoints

  expect(parseFailure(() => InventoryConverter.toVo(dto)).path).toBe(
    "inventory.bag[6].items[0].supplyHealthPoints",
  )
})

test("InventoryConverter_KeepsTheBagScreenFields", () => {
  const bag = InventoryConverter.toVo(inventoryDto).bag.flatMap((category) => category.items)
  const find = (itemId: string) => bag.find((item) => item.itemId === itemId)!

  expect(find("test-sword").contentOrder).toBe(3)
  expect(find("test-sword").weaponSkill?.skillId).toBe("burst")
  expect(find("test-exp-elixir").elixir).toEqual({
    kind: "Experience",
    multiplier: 1.5,
    seconds: 3600,
  })
  expect(find("test-random-stone").stone?.maximum?.attack).toBe(5)
  expect(find("test-refine-stone").refineRanges.map((range) => range.stat)).toEqual([
    "attack",
    "defense",
  ])
  expect(find("test-sword").elixir).toBeNull()
  expect(find("test-sword").stone).toBeNull()
  expect(find("test-sword").refineRanges).toEqual([])
})

test.each([
  ["contentOrder", "inventory.bag[0].items[0].contentOrder"],
  ["elixir", "inventory.bag[0].items[0].elixir"],
  ["stone", "inventory.bag[0].items[0].stone"],
  ["refineRanges", "inventory.bag[0].items[0].refineRanges"],
])("InventoryConverter_Missing_%s_NamesThePath", (field, path) => {
  const dto = asDto(inventoryDto)
  delete (dto.bag as { items: Record<string, unknown>[] }[])[0].items[0][field]

  expect(parseFailure(() => InventoryConverter.toVo(dto)).path).toBe(path)
})

test("InventoryConverter_RejectsAnUnknownRefineStat", () => {
  const dto = asDto(inventoryDto)
  const refineStones = (
    dto.bag as { category: string; items: { refineRanges: { stat: string }[] }[] }[]
  ).find((entry) => entry.category === "RefineStone")!
  refineStones.items[0].refineRanges[0].stat = "luck"

  expect(parseFailure(() => InventoryConverter.toVo(dto)).path).toBe(
    "inventory.bag[8].items[0].refineRanges[0].stat",
  )
})

test("InventoryConverter_KeepsArmorPenetration", () => {
  const dto = asDto(inventoryDto)
  const refineStones = (
    dto.bag as { category: string; items: { refineRanges: { stat: string }[] }[] }[]
  ).find((entry) => entry.category === "RefineStone")!
  refineStones.items[0].refineRanges[0].stat = "armorPenetration"

  const refineStone = InventoryConverter.toVo(dto).bag.find(
    (entry) => entry.category === "RefineStone",
  )!.items[0]

  expect(refineStone.refineRanges.map((range) => range.stat)).toEqual([
    "armorPenetration",
    "defense",
  ])
  expect(toStatBonus(asApiDto({ ...emptyBonus, armorPenetration: 8 }), "bonus")).toEqual({
    ...emptyBonus,
    armorPenetration: 8,
  })
})

test("InventoryConverter_AcceptsAMaximumHealthRefineRange", () => {
  const dto = asDto(inventoryDto)
  const refineStones = (
    dto.bag as { category: string; items: { refineRanges: { stat: string }[] }[] }[]
  ).find((entry) => entry.category === "RefineStone")!
  refineStones.items[0].refineRanges[0].stat = "maxHealthPoints"

  const refineStone = InventoryConverter.toVo(dto).bag.find(
    (entry) => entry.category === "RefineStone",
  )!.items[0]
  expect(refineStone.refineRanges[0].stat).toBe("maxHealthPoints")
})

test("InventoryConverter_RejectsAnUnknownCategory", () => {
  const dto = asDto(inventoryDto)
  ;(dto.bag as Record<string, unknown>[])[0].category = "Ring"

  expect(parseFailure(() => InventoryConverter.toVo(dto)).path).toBe("inventory.bag[0].category")
})

test("InventoryConverter_IgnoresUnknownFields", () => {
  const converted = InventoryConverter.toVo({ ...inventoryDto, weight: 12 })

  expect(converted).not.toHaveProperty("weight")
})

const useDto = {
  inventory: inventoryDto,
  obtained: [{ itemId: "item-568", name: "攻擊魔石", category: "Stone", quantity: 1 }],
  hatchedPet: null,
  levelsGained: 0,
  buff: {
    kind: "Experience",
    multiplier: 1.5,
    startsAt: "2026-11-12T06:30:00Z",
    endsAt: "2026-11-12T08:30:00Z",
    itemId: "item-2255",
    itemName: "戰鬥熟練手冊LV1",
  },
  offline: null,
  levelUp: null,
}

test("ItemUseConverter_ConvertsTheBuffEndToADate", () => {
  const used = ItemUseConverter.toVo(useDto)

  expect(used.obtained).toEqual([
    { itemId: "item-568", name: "攻擊魔石", category: "Stone", quantity: 1 },
  ])
  expect(used.buff).toEqual({
    kind: "Experience",
    multiplier: 1.5,
    startsAt: new Date(Date.UTC(2026, 10, 12, 6, 30)),
    endsAt: new Date(Date.UTC(2026, 10, 12, 8, 30)),
    itemId: "item-2255",
    itemName: "戰鬥熟練手冊LV1",
  })
})

test("ItemUseConverter_KeepsANoBuffResultAsNull", () => {
  expect(ItemUseConverter.toVo({ ...useDto, buff: null }).buff).toBeNull()
})

// 規格 Using an item reports the adventure it settled：先結算的道具帶那次結算，形狀同進冒險頁的回應
test("ItemUseConverter_ConvertsTheSettledTimeAway", () => {
  const offline = {
    events: [],
    summary: makeSummary({ fights: 300, wins: 300 }),
    eventsCoverAll: false,
    character: asApiDto(makeCharacter()),
    mercenary: null,
    waitSecondsLeft: 0,
    waitEvent: null,
    levelUp: null,
    areaStars: oneStar,
    activeMissions: [],
    offline: {
      awaySeconds: 7200,
      capped: false,
      levelBefore: 1,
      items: [],
      discardedItems: 0,
      missions: [],
    },
  }

  const used = ItemUseConverter.toVo({ ...useDto, offline })

  expect(used.offline?.offline.awaySeconds).toBe(7200)
  expect(used.offline?.summary.fights).toBe(300)
  expect(ItemUseConverter.toVo(useDto).offline).toBeNull()
  expect(
    parseFailure(() => ItemUseConverter.toVo({ ...useDto, offline: { ...offline, offline: null } }))
      .path,
  ).toBe("itemUse.offline.offline")
})

// 規格 level-up-popup：道具本身造成的升級帶在頂層，沒升級是 null
test("ItemUseConverter_KeepsTheLevelUpReport", () => {
  const levelUp = {
    levelBefore: 2,
    levelAfter: 3,
    growth: { strength: 2, intelligence: 0, agility: 1, spirit: 1 },
    maxHealthPointsGrowth: 40,
    maxManaPointsGrowth: 6,
    jobId: "warrior",
    jobName: "戰士",
    proficiency: 400,
    proficiencyLevelBefore: 0,
    proficiencyLevelAfter: 0,
    masterySkillName: null,
  }

  expect(ItemUseConverter.toVo({ ...useDto, levelUp }).levelUp).toEqual(levelUp)
  expect(ItemUseConverter.toVo(useDto).levelUp).toBeNull()
  expect(ItemUseConverter.toVo(useDto)).not.toHaveProperty("skillPoints")
})

test("ItemUseConverter_MissingInventoryFieldNamesThePath", () => {
  const dto = { ...useDto, inventory: { ...inventoryDto, bonus: undefined } }

  expect(parseFailure(() => ItemUseConverter.toVo(dto)).path).toBe("itemUse.inventory.bonus")
})

test("ItemUseConverter_IgnoresUnknownFields", () => {
  expect(ItemUseConverter.toVo({ ...useDto, sound: "pop" })).not.toHaveProperty("sound")
})

test("ItemUseConverter_ConvertsTheHatchedPet", () => {
  const pet = {
    monsterId: "monster-3",
    name: "草原狼",
    level: 4,
    personality: "Cold",
    rarity: "Uncommon",
  }

  expect(ItemUseConverter.toVo({ ...useDto, hatchedPet: pet }).hatchedPet).toEqual(pet)
  expect(ItemUseConverter.toVo(useDto).hatchedPet).toBeNull()
})

test("ItemUseConverter_RejectsAnUnknownPersonality", () => {
  const pet = { monsterId: "monster-3", name: "草原狼", level: 4, personality: "Shy" }

  expect(parseFailure(() => ItemUseConverter.toVo({ ...useDto, hatchedPet: pet })).path).toBe(
    "itemUse.hatchedPet.personality",
  )
})
