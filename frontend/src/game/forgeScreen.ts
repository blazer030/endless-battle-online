import { forgeTargets } from "./forge"
import { categoryLabel, type InventoryItem, type InventoryVo, type ItemCategory } from "./inventory"

// 鐵舖頁的帳簿架、鐵匠台詞、版位與裝備格子（設計：ForgeFit）

export type LedgerId = "refine" | "socket" | "synthesis"

export type LedgerInfo = {
  readonly id: LedgerId
  readonly name: string
  readonly greeting: string
}

// 台詞裡的「／」是對話框要保留的換行
export const ledgers: readonly LedgerInfo[] = [
  { id: "refine", name: "精鍊", greeting: "鐵砧空著呢。放上來，／我幫你把鈍邊都砸平整。" },
  {
    id: "socket",
    name: "鑲嵌",
    greeting: "裝備上的槽可不是裝飾品。／挑顆合適的石頭放進去吧。",
  },
  { id: "synthesis", name: "合成", greeting: "材料都帶齊了吧？剩下的，／交給我的爐子跟鎚子。" },
]

const OpeningLine = "嗯，我瞧瞧。"
const ClosingLine = "還有要敲的，／隨時拿過來。"

export type BookMoment = "closed" | "opening" | "open" | "closing"

// 翻開時對話框收起
export const smithLine = (ledgerIndex: number, moment: BookMoment): string | null => {
  if (moment === "opening") return OpeningLine
  if (moment === "closing") return ClosingLine
  if (moment === "open") return null
  return ledgers[ledgerIndex].greeting
}

// 從公會前的鐵舖招牌展開；k＝舞台高／844
const PanoramaHeight = 844
export const forgeRevealOrigin = (stageHeight: number) => {
  const scale = stageHeight / PanoramaHeight
  const pan = Math.min(1295 * scale - 195, 1512 * scale - 390)
  return { x: 1209 * scale - pan, y: 452 * scale + 19 }
}

// 624 高縮 0.76、780 高原尺寸；上緣 344 → 383
const BaseStageHeight = 624
const StageHeightRange = 156
const progress = (stageHeight: number) => (stageHeight - BaseStageHeight) / StageHeightRange
export const ledgerScale = (stageHeight: number) => 0.76 + progress(stageHeight) * 0.24
export const ledgerTop = (stageHeight: number) => 344 + progress(stageHeight) * 39

// 三本循環：中間那本左右各一本
export const turnLedger = (current: number, delta: number) =>
  (current + delta + ledgers.length) % ledgers.length

// −1 左、0 中間、1 右
export const ledgerOffset = (index: number, current: number) =>
  ((index - current + ledgers.length + 1) % ledgers.length) - 1

// 水平拖超過 40px 才算滑動：往左滑換下一本；其餘當點擊
const SwipeThreshold = 40
export type ShelfGesture = { kind: "swipe"; delta: 1 | -1 } | { kind: "click" }
export const shelfGesture = (deltaX: number): ShelfGesture =>
  Math.abs(deltaX) > SwipeThreshold
    ? { kind: "swipe", delta: deltaX < 0 ? 1 : -1 }
    : { kind: "click" }

export type EquipmentLedger = Exclude<LedgerId, "synthesis">
export type EquipmentBookmarkId = "all" | ItemCategory
export type EquipmentBookmark = { readonly id: EquipmentBookmarkId; readonly label: string }

// 飾品精鍊上限是 0，精鍊帳簿不列
const equipmentCategories: readonly ItemCategory[] = [
  "Weapon",
  "Head",
  "Body",
  "Hand",
  "Foot",
  "Accessory",
]
const ledgerCategories = (ledger: EquipmentLedger) =>
  ledger === "refine"
    ? equipmentCategories.filter((category) => category !== "Accessory")
    : equipmentCategories

export const equipmentBookmarks = (ledger: EquipmentLedger): EquipmentBookmark[] => [
  { id: "all", label: "全部" },
  ...ledgerCategories(ledger).map((category) => ({ id: category, label: categoryLabel(category) })),
]

export type EquipmentCell = {
  readonly item: InventoryItem
  readonly worn: boolean
  // 身上那件 active 為 false
  readonly inactive: boolean
  readonly refineLabel: string | null
  readonly tag: string | null
  readonly dimmed: boolean
  readonly ariaLabel: string
}

// 身上的在前、背包依序；變淡的照樣能點開卡片
export const equipmentCells = (
  inventory: InventoryVo,
  ledger: EquipmentLedger,
  bookmark: EquipmentBookmarkId,
): EquipmentCell[] => {
  const categories = new Set(ledgerCategories(ledger))
  const worn = new Set(inventory.equipment.map(({ item }) => item.inventoryId))
  const inactive = new Set(
    inventory.equipment.filter((entry) => !entry.active).map(({ item }) => item.inventoryId),
  )
  return forgeTargets(inventory)
    .filter((item) => categories.has(item.category))
    .filter((item) => bookmark === "all" || item.category === bookmark)
    .map((item) => {
      const isWorn = worn.has(item.inventoryId)
      const refineLabel = item.refineLevel > 0 ? `+${item.refineLevel}` : null
      const atMax = item.refineLevel >= item.refineMax
      const detail = ledger === "refine" ? `精鍊上限 +${item.refineMax}` : `${item.holes} 孔`
      const name = refineLabel === null ? item.name : `${item.name} ${refineLabel}`
      return {
        item,
        worn: isWorn,
        inactive: inactive.has(item.inventoryId),
        refineLabel,
        tag:
          ledger === "refine"
            ? atMax
              ? "上限"
              : null
            : item.holes > 0
              ? `${item.sockets.length}/${item.holes}`
              : "無孔",
        dimmed: ledger === "refine" ? atMax : item.holes === 0,
        ariaLabel: [
          name,
          ...(isWorn ? ["裝備中"] : []),
          ...(inactive.has(item.inventoryId) ? ["失效"] : []),
          detail,
        ].join("，"),
      }
    })
}
