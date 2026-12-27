import { describe, expect, test } from "vitest"
import { makeInventory, makeItem } from "../test/fixtures"
import {
  boxesLeft,
  isBox,
  bagLayout,
  bagRevealOrigin,
  defaultSort,
  expansionTickets,
  gridCells,
  itemActions,
  LoadingCellCount,
  readSortPreferences,
  scrollHints,
  socketGem,
  sortItems,
  sortOptions,
  sortFor,
  SortStorageKey,
  toggleSort,
  writeSortPreferences,
  type SortStorage,
} from "./bag"
import type { InventoryItem, StatBonus } from "./inventory"

const weapon = (
  inventoryId: number,
  contentOrder: number,
  attack: number,
  overrides: Partial<InventoryItem> = {},
) =>
  makeItem({
    inventoryId,
    contentOrder,
    name: `w${inventoryId}`,
    bonus: { ...makeItem().refineBonus, attack },
    ...overrides,
  })

const names = (items: readonly InventoryItem[]) => items.map((item) => item.name)

describe("gridCells", () => {
  test("容量 20、3 件 → 3 道具＋17 空格＋擴充格", () => {
    const items = [weapon(1, 1, 8), weapon(2, 2, 8), weapon(3, 3, 8)]

    const cells = gridCells({ capacity: 20, items })

    expect(cells.filter((cell) => cell.kind === "item")).toHaveLength(3)
    expect(cells.filter((cell) => cell.kind === "empty")).toHaveLength(17)
    expect(cells.at(-1)).toEqual({ kind: "expand" })
    expect(cells).toHaveLength(21)
  })

  test("讀取中 12 空格、沒有擴充格", () => {
    const cells = gridCells(null)

    expect(cells).toHaveLength(LoadingCellCount)
    expect(cells.every((cell) => cell.kind === "empty")).toBe(true)
  })
})

describe("sortOptions", () => {
  test.each([
    ["Weapon", ["種類", "取得順序", "物理攻擊", "魔法攻擊"]],
    ["Head", ["種類", "取得順序", "物理護甲", "魔法護甲"]],
    ["Foot", ["種類", "取得順序", "物理護甲", "魔法護甲"]],
    ["Accessory", ["種類", "取得順序", "物理攻擊", "魔法攻擊", "物理護甲", "魔法護甲"]],
    ["Consumable", ["種類", "取得順序", "數量"]],
    ["Key", ["種類", "取得順序", "數量"]],
  ] as const)("%s", (category, labels) => {
    expect(sortOptions(category).map((option) => option.label)).toEqual(labels)
  })
})

describe("sortItems", () => {
  const a = weapon(11, 1, 8, { name: "A" })
  const b = weapon(12, 2, 12, { name: "B" })
  const c = weapon(13, 3, 8, { name: "C" })

  test.each([
    [{ key: "attack", descending: false }, ["B", "A", "C"]],
    [{ key: "attack", descending: true }, ["A", "C", "B"]],
    [{ key: "kind", descending: true }, ["C", "B", "A"]],
    [{ key: "kind", descending: false }, ["A", "B", "C"]],
  ] as const)("weapon order %o", (preference, expected) => {
    expect(names(sortItems([c, a, b], preference))).toEqual(expected)
  })

  test("種類：同一種精鍊高的在前", () => {
    const plain = weapon(1, 5, 8, { name: "plain" })
    const refined = weapon(2, 5, 8, { name: "refined", refineLevel: 3 })

    expect(names(sortItems([plain, refined], defaultSort))).toEqual(["refined", "plain"])
  })

  test("物理攻擊算進精鍊加成與魔石", () => {
    const refined = weapon(1, 1, 8, {
      name: "refined",
      refineBonus: { ...makeItem().refineBonus, attack: 3 },
    })
    const socketed = weapon(2, 2, 8, {
      name: "socketed",
      sockets: [
        {
          hole: 1,
          stoneId: "s",
          stoneName: "s",
          kind: null,
          rolled: { ...makeItem().refineBonus, attack: 5 },
        },
      ],
    })

    expect(names(sortItems([refined, socketed], { key: "attack", descending: false }))).toEqual([
      "socketed",
      "refined",
    ])
  })

  test("數量多的在前，同數量照種類", () => {
    const few = makeItem({ name: "few", category: "Consumable", contentOrder: 1, quantity: 3 })
    const many = makeItem({ name: "many", category: "Consumable", contentOrder: 2, quantity: 30 })
    const alsoFew = makeItem({
      name: "alsoFew",
      category: "Consumable",
      contentOrder: 0,
      quantity: 3,
    })

    expect(names(sortItems([few, many, alsoFew], { key: "quantity", descending: false }))).toEqual([
      "many",
      "alsoFew",
      "few",
    ])
  })

  test("取得順序：背包編號小的在前", () => {
    const late = weapon(9, 1, 8, { name: "late" })
    const early = weapon(4, 2, 8, { name: "early" })

    expect(names(sortItems([late, early], { key: "acquired", descending: false }))).toEqual([
      "early",
      "late",
    ])
    expect(names(sortItems([late, early], { key: "acquired", descending: true }))).toEqual([
      "late",
      "early",
    ])
  })
})

describe("toggleSort", () => {
  test("點同一項切換方向", () => {
    expect(toggleSort({ key: "attack", descending: false }, "attack")).toEqual({
      key: "attack",
      descending: true,
    })
    expect(toggleSort({ key: "attack", descending: true }, "attack")).toEqual({
      key: "attack",
      descending: false,
    })
  })

  test("點別項換排序並回正序", () => {
    expect(toggleSort({ key: "attack", descending: true }, "magicAttack")).toEqual({
      key: "magicAttack",
      descending: false,
    })
  })
})

const memoryStorage = (initial: string | null = null) => {
  const values = new Map<string, string>()
  if (initial !== null) values.set(SortStorageKey, initial)
  const storage: SortStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value)
    },
  }
  return { storage, values }
}

const throwingStorage: SortStorage = {
  getItem: () => {
    throw new Error("blocked")
  },
  setItem: () => {
    throw new Error("blocked")
  },
}

describe("sort preferences", () => {
  test("寫入後讀回，每類各自記", () => {
    const { storage } = memoryStorage()

    writeSortPreferences(storage, { Weapon: { key: "attack", descending: true } })
    const read = readSortPreferences(storage)

    expect(sortFor(read, "Weapon")).toEqual({ key: "attack", descending: true })
    expect(sortFor(read, "Consumable")).toEqual(defaultSort)
  })

  test.each([
    ["壞掉的 JSON", "{"],
    ["不是物件", "[1,2]"],
    ["不認得的排序", '{"Weapon":{"key":"weight","descending":false}}'],
    ["分類用不到的排序", '{"Weapon":{"key":"quantity","descending":false}}'],
    ["方向不是布林", '{"Weapon":{"key":"attack","descending":"yes"}}'],
  ])("%s → 預設", (_, raw) => {
    const { storage } = memoryStorage(raw)

    expect(sortFor(readSortPreferences(storage), "Weapon")).toEqual(defaultSort)
  })

  test("不認得的分類鍵不影響其他分類", () => {
    const { storage } = memoryStorage(
      '{"Ring":{"key":"kind","descending":true},"Weapon":{"key":"attack","descending":false}}',
    )

    expect(sortFor(readSortPreferences(storage), "Weapon")).toEqual({
      key: "attack",
      descending: false,
    })
  })

  test("localStorage 丟例外時讀到預設、寫入不報錯", () => {
    expect(sortFor(readSortPreferences(throwingStorage), "Weapon")).toEqual(defaultSort)
    expect(() => writeSortPreferences(throwingStorage, { Weapon: defaultSort })).not.toThrow()
  })
})

describe("itemActions", () => {
  const sword = makeItem({ inventoryId: 1 })
  const supply = makeItem({
    inventoryId: 2,
    itemId: "potion-s",
    category: "Consumable",
    consumable: "Supply",
    quantity: 20,
  })
  const empty = makeInventory()
  const fullConsumables = makeInventory(
    Array.from({ length: 15 }, (_, index) =>
      makeItem({ inventoryId: 100 + index, category: "Consumable", consumable: "StoneBox" }),
    ),
  )
  const fullWeapons = makeInventory(
    Array.from({ length: 15 }, (_, index) => makeItem({ inventoryId: 200 + index })),
  )

  test.each([
    [
      "背包裡的裝備",
      sword,
      "bag",
      true,
      { sell: true, main: { kind: "equip", disabled: false, note: null } },
    ],
    [
      "條件不符的裝備",
      sword,
      "bag",
      false,
      { sell: true, main: { kind: "equip", disabled: true, note: null } },
    ],
    [
      "補給藥劑",
      supply,
      "bag",
      true,
      { sell: true, main: { kind: "supply", disabled: false, note: null } },
    ],
    [
      "地區蛋",
      makeItem({ category: "Consumable", consumable: "PetEgg", eggPlaceName: "中央平原" }),
      "bag",
      true,
      { sell: true, main: { kind: "use", disabled: false, note: null } },
    ],
    [
      "可以使用的消耗品",
      makeItem({ category: "Consumable", consumable: "StoneBox" }),
      "bag",
      true,
      { sell: true, main: { kind: "use", disabled: false, note: null } },
    ],
    [
      "背包擴充券",
      makeItem({ category: "Consumable", consumable: "BagExpansion" }),
      "bag",
      true,
      { sell: true, main: null },
    ],
    ["魔石", makeItem({ category: "Stone" }), "bag", true, { sell: true, main: null }],
    ["精鍊石", makeItem({ category: "RefineStone" }), "bag", true, { sell: true, main: null }],
    ["材料", makeItem({ category: "Material" }), "bag", true, { sell: true, main: null }],
    ["鑰匙", makeItem({ category: "Key" }), "bag", true, { sell: true, main: null }],
    ["勳章", makeItem({ category: "Medal" }), "bag", true, { sell: false, main: null }],
    [
      "身上的裝備",
      sword,
      "Weapon",
      true,
      { sell: false, main: { kind: "unequip", disabled: false, note: null } },
    ],
    [
      "補給欄",
      supply,
      "Supply",
      true,
      { sell: false, main: { kind: "unequip", disabled: false, note: null } },
    ],
  ] as const)("%s", (_, item, location, meets, expected) => {
    expect(itemActions(item, location, { inventory: empty, meetsRequirements: meets })).toEqual(
      expected,
    )
  })

  test("卸下時該類滿了停用並說明", () => {
    const blocked = { kind: "unequip", disabled: true, note: "背包這一類已滿，卸不下來" }

    expect(
      itemActions(sword, "Weapon", { inventory: fullWeapons, meetsRequirements: true }).main,
    ).toEqual(blocked)
    expect(
      itemActions(supply, "Supply", { inventory: fullConsumables, meetsRequirements: true }).main,
    ).toEqual(blocked)
  })

  // 規格 Scenario「Supply unequip fills a matching stack」：伺服器先疊到同種、未強化的那疊，疊得下就不用空格
  test("補給欄卸下時同種道具疊得下就可以按", () => {
    const potions = (quantity: number, enhanced = false) =>
      makeInventory([
        makeItem({
          inventoryId: 300,
          itemId: "potion-s",
          category: "Consumable",
          consumable: "Supply",
          quantity,
          enhanced,
        }),
        ...Array.from({ length: 14 }, (_, index) =>
          makeItem({ inventoryId: 100 + index, category: "Consumable", consumable: "StoneBox" }),
        ),
      ])
    const equipped = makeItem({
      inventoryId: 2,
      itemId: "potion-s",
      category: "Consumable",
      consumable: "Supply",
      quantity: 30,
    })
    const actionsWith = (inventory: ReturnType<typeof makeInventory>) =>
      itemActions(equipped, "Supply", { inventory, meetsRequirements: true }).main

    expect(actionsWith(potions(51))).toEqual({ kind: "unequip", disabled: false, note: null })
    expect(actionsWith(potions(80))?.disabled).toBe(true)
    expect(actionsWith(potions(51, true))?.disabled).toBe(true)
  })
})

describe("scrollHints", () => {
  test.each([
    [0, 284, 516, false, true],
    [100, 284, 516, true, true],
    [232, 284, 516, true, false],
    [0, 440, 440, false, false],
  ])(
    "scrollTop %i、clientHeight %i、scrollHeight %i",
    (scrollTop, clientHeight, scrollHeight, top, bottom) => {
      expect(scrollHints({ scrollTop, clientHeight, scrollHeight })).toEqual({ top, bottom })
    },
  )
})

describe("bagLayout", () => {
  test.each([
    [624, 284, 250, 370],
    [700, 360, 326, 446],
    [780, 440, 406, 526],
  ])("H %i", (height, tagColumnHeight, gridHeight, detailMaxHeight) => {
    expect(bagLayout(height)).toEqual({ tagColumnHeight, gridHeight, detailMaxHeight })
  })
})

describe("socketGem", () => {
  const rolled = (values: Partial<StatBonus>): StatBonus => ({
    ...makeItem().refineBonus,
    ...values,
  })

  test.each([
    ["物理攻擊 5", rolled({ attack: 5 }), "red"],
    ["魔法護甲 3", rolled({ magicDefense: 3 }), "white"],
    ["HP 上限 700、精神 4", rolled({ maxHealthPoints: 700, spirit: 4 }), "yellow"],
    ["敏捷 4、物理攻擊 4 同值照順序", rolled({ agility: 4, attack: 4 }), "red"],
    ["魔法攻擊", rolled({ magicAttack: 1 }), "purple"],
    ["物理護甲", rolled({ defense: 2 }), "blue"],
    ["精神", rolled({ spirit: 2 }), "green"],
    ["全 0 取第一項", rolled({}), "red"],
  ])("%s", (_, bonus, gem) => {
    expect(socketGem(bonus)).toBe(gem)
  })
})

// 擴充券可能分成好幾疊：數量加總，擴充時用第一疊
describe("expansionTickets", () => {
  const ticket = (inventoryId: number, quantity: number) =>
    makeItem({ inventoryId, category: "Consumable", consumable: "BagExpansion", quantity })

  test("加總各疊，送第一疊", () => {
    const inventory = makeInventory([
      makeItem({ inventoryId: 1, category: "Consumable", consumable: "Supply", quantity: 9 }),
      ticket(7, 2),
      ticket(8, 3),
    ])

    const tickets = expansionTickets(inventory)

    expect([tickets.first?.inventoryId, tickets.quantity]).toEqual([7, 5])
  })

  test("沒有券", () => {
    expect(expansionTickets(makeInventory([]))).toEqual({ first: null, quantity: 0 })
  })
})

// 城鎮「背包」紙籤的位置，進出背包頁的展開圓心（跟角色頁一樣在 GameScreen 用）
test("bagRevealOrigin_IsTheBagSign", () => {
  expect(bagRevealOrigin()).toEqual({ x: 311, y: 255 })
})

// 只有魔石寶箱與精鍊寶盒開出結果彈窗，其他消耗品照舊出提示條
describe("isBox", () => {
  test.each([
    ["StoneBox", true],
    ["RefineBox", true],
    ["None", false],
    ["Supply", false],
    ["StatPotion", false],
    ["BagExpansion", false],
    ["PetEgg", false],
    ["ExperienceCapsule", false],
    ["Elixir", false],
  ] as const)("%s → %s", (consumable, expected) => {
    expect(isBox(makeItem({ category: "Consumable", consumable }))).toBe(expected)
  })
})

// 規格 bag-screen「Opening a box shows a result popup」的 popup content 表：用掉之後背包裡同一種寶箱還剩幾個
describe("boxesLeft", () => {
  const box = (inventoryId: number, itemId: string, quantity: number) =>
    makeItem({ inventoryId, itemId, category: "Consumable", consumable: "StoneBox", quantity })

  test.each([
    ["魔石寶箱還剩 2 個", [box(60, "stone-box", 2)], "stone-box", 2],
    ["大魔石寶箱用完了", [box(61, "stone-box", 3)], "large-stone-box", 0],
    ["精鍊寶盒還剩 1 個", [box(62, "refine-box", 1)], "refine-box", 1],
  ])("%s", (_case, items, itemId, count) => {
    expect(boxesLeft(makeInventory(items), { inventoryId: 60, itemId }).count).toBe(count)
  })

  test("好幾疊時加總，下一個優先用原本那一疊", () => {
    const left = boxesLeft(makeInventory([box(70, "stone-box", 99), box(60, "stone-box", 4)]), {
      inventoryId: 60,
      itemId: "stone-box",
    })
    expect(left.count).toBe(103)
    expect(left.next?.inventoryId).toBe(60)
  })

  test("原本那一疊用完了就用同一種的另一疊；都沒有就沒有下一個", () => {
    const inventory = makeInventory([box(70, "stone-box", 5)])
    expect(boxesLeft(inventory, { inventoryId: 60, itemId: "stone-box" }).next?.inventoryId).toBe(
      70,
    )
    expect(boxesLeft(inventory, { inventoryId: 70, itemId: "refine-box" }).next).toBeNull()
  })
})
