import {
  bagSlotsOf,
  bonusLabels,
  isEquipment,
  isSupply,
  isUsable,
  itemCategoryIds,
  MaxStackQuantity,
  type EquipmentSlot,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type StatBonus,
} from "./inventory"

// 背包頁的格子、排序（設計：BagFit）

export type GridCell =
  | { readonly kind: "item"; readonly item: InventoryItem }
  | { readonly kind: "empty" }
  | { readonly kind: "expand" }

export const LoadingCellCount = 12

// 開寶箱用結果彈窗，其他消耗品用提示條
export const isBox = (item: Pick<InventoryItem, "consumable">) =>
  item.consumable === "StoneBox" || item.consumable === "RefineBox"

// 用掉一個之後，背包裡同一種寶箱還剩幾個（各疊加總）；「再開一個」優先用原本那一疊，不在了就用同一種的另一疊
export const boxesLeft = (
  inventory: Pick<InventoryVo, "bag">,
  box: Pick<InventoryItem, "inventoryId" | "itemId">,
): { count: number; next: InventoryItem | null } => {
  const stacks = bagSlotsOf(inventory, "Consumable").items.filter(
    (item) => item.itemId === box.itemId,
  )
  return {
    count: stacks.reduce((total, item) => total + item.quantity, 0),
    next: stacks.find((item) => item.inventoryId === box.inventoryId) ?? stacks[0] ?? null,
  }
}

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
  attack: "物理攻擊",
  magicAttack: "魔法攻擊",
  defense: "物理護甲",
  magicDefense: "魔法護甲",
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

export type MainAction = {
  readonly kind: "equip" | "unequip" | "supply" | "use"
  readonly disabled: boolean
  readonly note: string | null
}

export type ItemActions = { readonly sell: boolean; readonly main: MainAction | null }

export const UnequipBlockedNote = "背包這一類已滿，卸不下來"

const action = (
  kind: MainAction["kind"],
  disabled = false,
  note: string | null = null,
): MainAction => ({
  kind,
  disabled,
  note,
})

// 卸下放不放得回背包：照伺服器的規則，補給品先疊到同種、未強化的那疊（每疊上限 99），疊不下的才佔空格
const fitsBackInBag = (
  item: InventoryItem,
  location: EquipmentSlot,
  inventory: Pick<InventoryVo, "bag">,
): boolean => {
  const returnsTo = bagSlotsOf(inventory, location === "Supply" ? "Consumable" : location)
  const freeSlots = returnsTo.capacity - returnsTo.items.length
  if (location !== "Supply") return freeSlots > 0
  const stackRoom = returnsTo.items
    .filter((entry) => entry.itemId === item.itemId && !entry.enhanced)
    .reduce((room, entry) => room + Math.max(0, MaxStackQuantity - entry.quantity), 0)
  return stackRoom + Math.max(0, freeSlots) * MaxStackQuantity >= item.quantity
}

// location："bag" 是背包裡，其他是身上的欄位；卸下回到的分類（補給欄算道具類）放不下就停用
export const itemActions = (
  item: InventoryItem,
  location: "bag" | EquipmentSlot,
  context: { readonly inventory: Pick<InventoryVo, "bag">; readonly meetsRequirements: boolean },
): ItemActions => {
  if (location !== "bag") {
    return {
      sell: false,
      main: fitsBackInBag(item, location, context.inventory)
        ? action("unequip")
        : action("unequip", true, UnequipBlockedNote),
    }
  }
  if (item.category === "Medal") return { sell: false, main: null }
  if (isEquipment(item.category))
    return { sell: true, main: action("equip", !context.meetsRequirements) }
  if (isSupply(item)) return { sell: true, main: action("supply") }
  if (isUsable(item)) return { sell: true, main: action("use") }
  return { sell: true, main: null }
}

export type ScrollMetrics = {
  readonly scrollTop: number
  readonly clientHeight: number
  readonly scrollHeight: number
}

// 上方還有內容時顯示上緣提示，下方還有內容時顯示下緣提示；各留 1px 容差
export const scrollHints = ({ scrollTop, clientHeight, scrollHeight }: ScrollMetrics) => ({
  top: scrollTop > 1,
  bottom: scrollTop + clientHeight < scrollHeight - 1,
})

// 舞台高 H：吊牌欄 330～H−10、格子 362～H−12、詳情卡最高 H−254
export const bagLayout = (stageHeight: number) => ({
  tagColumnHeight: stageHeight - 340,
  gridHeight: stageHeight - 374,
  detailMaxHeight: stageHeight - 254,
})

export type Gem = "red" | "purple" | "blue" | "white" | "green" | "yellow"

// 寶石顏色只看九項基本加成，戰鬥值不影響
const gemOf = {
  attack: "red",
  strength: "red",
  magicAttack: "purple",
  intelligence: "purple",
  defense: "blue",
  magicDefense: "white",
  agility: "green",
  spirit: "green",
  maxHealthPoints: "yellow",
} as const satisfies Partial<Record<keyof StatBonus, Gem>>

type GemStat = keyof typeof gemOf

// 孔裡寶石的顏色：擲出的加成取數值最大的那項，同值照 bonusLabels 順序
export const socketGem = (rolled: StatBonus): Gem => {
  const [first, ...rest] = bonusLabels
    .map(({ key }) => key)
    .filter((key): key is GemStat => key in gemOf)
  const top = rest.reduce((best, key) => (rolled[key] > rolled[best] ? key : best), first)
  return gemOf[top]
}

// 從城門口「背包」紙籤中心圓形展開；城門口那段不跟高度縮放，圓心固定
export const bagRevealOrigin = () => ({ x: 311, y: 255 })

export type ExpansionTickets = {
  readonly first: InventoryItem | null
  readonly quantity: number
}

// 沒有擴充券時視窗顯示的每張格數（內容裡的擴充券都是 +5）
export const DefaultExpansionStep = 5

// 背包擴充券：各疊數量加總；擴充時送第一疊
export const expansionTickets = (inventory: InventoryVo): ExpansionTickets => {
  const tickets = bagSlotsOf(inventory, "Consumable").items.filter(
    (item) => item.consumable === "BagExpansion",
  )
  return {
    first: tickets[0] ?? null,
    quantity: tickets.reduce((total, item) => total + item.quantity, 0),
  }
}
