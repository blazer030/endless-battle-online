import {
  isEquipment,
  itemCategoryIds,
  type InventoryItem,
  type ItemCategory,
  type StatBonus,
} from "./inventory"

// 背包頁的格子、排序（設計：BagFit）

export type GridCell =
  | { readonly kind: "item"; readonly item: InventoryItem }
  | { readonly kind: "empty" }
  | { readonly kind: "expand" }

export const LoadingCellCount = 12

// 道具在前、空格補到容量、最後一格「＋」；讀取中（null）固定 12 個空格
export const gridCells = (
  category: { readonly capacity: number; readonly items: readonly InventoryItem[] } | null,
): GridCell[] => {
  if (category === null) return Array.from({ length: LoadingCellCount }, () => ({ kind: "empty" }))
  const emptyCount = Math.max(0, category.capacity - category.items.length)
  return [
    ...category.items.map((item): GridCell => ({ kind: "item", item })),
    ...Array.from({ length: emptyCount }, (): GridCell => ({ kind: "empty" })),
    { kind: "expand" },
  ]
}

export const sortKeys = [
  "kind",
  "acquired",
  "attack",
  "magicAttack",
  "defense",
  "magicDefense",
  "quantity",
] as const
export type SortKey = (typeof sortKeys)[number]

export type SortPreference = { readonly key: SortKey; readonly descending: boolean }

export const defaultSort: SortPreference = { key: "kind", descending: false }

const sortLabels: Record<SortKey, string> = {
  kind: "種類",
  acquired: "取得順序",
  attack: "物攻",
  magicAttack: "魔攻",
  defense: "物防",
  magicDefense: "魔防",
  quantity: "數量",
}

export const sortLabel = (key: SortKey) => sortLabels[key]

const optionKeys = (category: ItemCategory): readonly SortKey[] => {
  switch (category) {
    case "Weapon":
      return ["kind", "acquired", "attack", "magicAttack"]
    case "Accessory":
      return ["kind", "acquired", "attack", "magicAttack", "defense", "magicDefense"]
    default:
      return isEquipment(category)
        ? ["kind", "acquired", "defense", "magicDefense"]
        : ["kind", "acquired", "quantity"]
  }
}

export const sortOptions = (category: ItemCategory) =>
  optionKeys(category).map((key) => ({ key, label: sortLabels[key] }))

type Compare = (left: InventoryItem, right: InventoryItem) => number

// 道具加成＋精鍊加成＋各孔魔石
export const totalBonus = (item: InventoryItem, stat: keyof StatBonus) =>
  item.bonus[stat] +
  item.refineBonus[stat] +
  item.sockets.reduce((sum, socket) => sum + socket.rolled[stat], 0)

// 種類：內容順序小的在前，同一種精鍊高的在前
const byKind: Compare = (left, right) =>
  left.contentOrder - right.contentOrder || right.refineLevel - left.refineLevel

// 加成高的在前
const byStat =
  (stat: keyof StatBonus): Compare =>
  (left, right) =>
    totalBonus(right, stat) - totalBonus(left, stat)

const mainKey: Record<Exclude<SortKey, "kind">, Compare> = {
  acquired: (left, right) => left.inventoryId - right.inventoryId,
  quantity: (left, right) => right.quantity - left.quantity,
  attack: byStat("attack"),
  magicAttack: byStat("magicAttack"),
  defense: byStat("defense"),
  magicDefense: byStat("magicDefense"),
}

// 倒序只反轉主鍵；主鍵相同照種類正序，再相同照背包編號
export const sortItems = (
  items: readonly InventoryItem[],
  preference: SortPreference,
): InventoryItem[] => {
  const direction = preference.descending ? -1 : 1
  const primary: Compare = (left, right) =>
    preference.key === "kind"
      ? direction * (left.contentOrder - right.contentOrder)
      : direction * mainKey[preference.key](left, right)
  return [...items].sort(
    (left, right) =>
      primary(left, right) || byKind(left, right) || left.inventoryId - right.inventoryId,
  )
}

// 再點目前那項切換方向，點別項換排序並回正序
export const toggleSort = (current: SortPreference, key: SortKey): SortPreference =>
  current.key === key ? { key, descending: !current.descending } : { key, descending: false }

export type SortPreferences = Partial<Record<ItemCategory, SortPreference>>

export const sortFor = (preferences: SortPreferences, category: ItemCategory): SortPreference =>
  preferences[category] ?? defaultSort

export const SortStorageKey = "ebo.bag.sort"

// 由畫面傳入 localStorage；讀寫失敗都當作沒有存過
export type SortStorage = {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const toPreference = (category: ItemCategory, value: unknown): SortPreference | null => {
  if (!isRecord(value) || typeof value.descending !== "boolean") return null
  const key = optionKeys(category).find((option) => option === value.key)
  return key === undefined ? null : { key, descending: value.descending }
}

export const readSortPreferences = (storage: SortStorage): SortPreferences => {
  let parsed: unknown
  try {
    parsed = JSON.parse(storage.getItem(SortStorageKey) ?? "{}")
  } catch {
    return {}
  }
  if (!isRecord(parsed)) return {}
  const preferences: SortPreferences = {}
  for (const category of itemCategoryIds) {
    const preference = toPreference(category, parsed[category])
    if (preference !== null) preferences[category] = preference
  }
  return preferences
}

export const writeSortPreferences = (storage: SortStorage, preferences: SortPreferences) => {
  try {
    storage.setItem(SortStorageKey, JSON.stringify(preferences))
  } catch {
    // 存不了只是下次回到預設排序
  }
}
