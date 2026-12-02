import { describe, expect, test } from "vitest"
import { makeItem } from "../test/fixtures"
import {
  defaultSort,
  gridCells,
  LoadingCellCount,
  readSortPreferences,
  sortItems,
  sortOptions,
  sortFor,
  SortStorageKey,
  toggleSort,
  writeSortPreferences,
  type SortStorage,
} from "./bag"
import type { InventoryItem } from "./inventory"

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
    ["Weapon", ["種類", "取得順序", "物攻", "魔攻"]],
    ["Head", ["種類", "取得順序", "物防", "魔防"]],
    ["Foot", ["種類", "取得順序", "物防", "魔防"]],
    ["Accessory", ["種類", "取得順序", "物攻", "魔攻", "物防", "魔防"]],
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

  test("物攻算進精鍊加成與魔石", () => {
    const refined = weapon(1, 1, 8, {
      name: "refined",
      refineBonus: { ...makeItem().refineBonus, attack: 3 },
    })
    const socketed = weapon(2, 2, 8, {
      name: "socketed",
      sockets: [
        { hole: 1, stoneId: "s", stoneName: "s", rolled: { ...makeItem().refineBonus, attack: 5 } },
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
