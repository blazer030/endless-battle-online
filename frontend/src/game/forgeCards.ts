import { socketGem, type Gem } from "./bag"
import { effectRow, refineRangesText } from "./bagText"
import {
  countInBag,
  DrillSuccessPercent,
  MaxHoles,
  type DropPlace,
  type RefineStoneSource,
} from "./forge"
import { stoneSeries, StonesPerPair } from "./forgeRecipes"
import {
  bagSlotsOf,
  bonusText,
  categoryLabel,
  ForgeToolNames,
  ForgeTools,
  type InventoryItem,
  type InventoryVo,
} from "./inventory"

// 鐵舖的精鍊卡與鑲嵌卡（設計：ForgeFit）

const RecoverPercent = 24

// 同種道具分好幾格時合成一列：持有數加總、送出用第一格
type StackRow = { readonly first: InventoryItem; readonly owned: number }
const stackRows = (items: readonly InventoryItem[]): StackRow[] => {
  const rows = new Map<string, StackRow>()
  for (const item of items) {
    const row = rows.get(item.itemId)
    rows.set(item.itemId, { first: row?.first ?? item, owned: (row?.owned ?? 0) + item.quantity })
  }
  return [...rows.values()]
}

// 精鍊卡、鑲嵌卡的標頭：道具名（精鍊過的加 +N）、部位與是否穿在身上
export const equipmentHeading = (item: InventoryItem, worn: boolean) => ({
  title: item.refineLevel > 0 ? `${item.name} +${item.refineLevel}` : item.name,
  subtitle: `${categoryLabel(item.category)}${worn ? "・裝備中" : ""}`,
})

// 精鍊卡的副標另外接上限
export const refineHeading = (item: InventoryItem, worn: boolean) => {
  const heading = equipmentHeading(item, worn)
  return { ...heading, subtitle: `${heading.subtitle}・上限 +${item.refineMax}` }
}

export type RefineSelection = { readonly stoneId: string | null; readonly useSafeStone: boolean }

export type RefineStoneRow = {
  readonly itemId: string
  readonly inventoryId: number
  readonly name: string
  readonly effect: string
  readonly owned: string
  readonly selected: boolean
}

export type RefineCard = {
  readonly current: string
  readonly next: string
  readonly rate: string | null
  // 卡上數字另寫：到上限是「—」
  readonly ratePercent: string
  readonly rateLow: boolean
  readonly bonus: string
  readonly stones: readonly RefineStoneRow[]
  readonly selectedStone: RefineStoneRow | null
  readonly emptyText: string | null
  readonly safeStone: { readonly owned: string; readonly disabled: boolean; readonly on: boolean }
  readonly sealDisabled: boolean
}

const refineStonesOfLevel = (inventory: InventoryVo, level: number) =>
  bagSlotsOf(inventory, "RefineStone").items.filter((stone) => stone.refineStoneLevel === level)

// 成功率低於這個數字時卡上改用警示色
const LowRatePercent = 50

// 成功率 101 − 10 × 下一級；只列持有的下一級精鍊石。選的不在清單時，
// 先改選跟上一次用的同一種（lastStoneName），沒有才選第一顆
export const refineCard = (
  inventory: InventoryVo,
  item: InventoryItem,
  selection: RefineSelection,
  lastStoneName: string | null = null,
): RefineCard => {
  const nextLevel = item.refineLevel + 1
  const atMax = item.refineLevel >= item.refineMax
  const rows = atMax ? [] : stackRows(refineStonesOfLevel(inventory, nextLevel))
  const sameKind =
    lastStoneName === null
      ? undefined
      : rows.find((row) => stoneSeries(row.first.name) === stoneSeries(lastStoneName))
  const selectedId = rows.some((row) => row.first.itemId === selection.stoneId)
    ? selection.stoneId
    : ((sameKind ?? rows[0])?.first.itemId ?? null)
  const stones = rows.map(({ first, owned }) => ({
    itemId: first.itemId,
    inventoryId: first.inventoryId,
    name: first.name,
    effect: refineRangesText(first),
    owned: `持有 ${owned}`,
    selected: first.itemId === selectedId,
  }))
  const safeOwned = countInBag(inventory, ForgeTools.safeRefineStone)
  const successPercent = 101 - 10 * nextLevel
  return {
    current: `+${item.refineLevel}`,
    next: atMax ? "上限" : `+${nextLevel}`,
    rate: atMax ? null : `成功率 ${successPercent}%`,
    ratePercent: atMax ? "—" : `${successPercent}%`,
    rateLow: !atMax && successPercent < LowRatePercent,
    bonus: bonusText(item.refineBonus) || "無",
    stones,
    selectedStone: stones.find((stone) => stone.selected) ?? null,
    emptyText: !atMax && stones.length === 0 ? `背包裡沒有 Lv ${nextLevel} 精鍊石。` : null,
    safeStone: {
      owned: `持有 ${safeOwned}`,
      disabled: safeOwned === 0,
      on: selection.useSafeStone && safeOwned > 0,
    },
    sealDisabled: atMax || stones.length === 0,
  }
}

export type MissingStoneRow = {
  readonly itemId: string
  readonly name: string
  readonly effect: string
  readonly drops: readonly DropPlace[]
  // 用低一級的合成：持有/需要，夠了才有可以去合成的那格（inventoryId）
  readonly merge: { readonly text: string; readonly stoneInventoryId: number | null } | null
}

export type MissingStones = {
  readonly heading: string
  readonly rows: readonly MissingStoneRow[]
}

// 背包沒有下一級精鍊石時去哪拿：Lv 1 列會掉的；Lv 2 以上列用低一級合得出來的，夠兩顆的排前面
export const missingStones = (
  inventory: InventoryVo,
  catalog: readonly RefineStoneSource[],
  item: InventoryItem,
): MissingStones | null => {
  const level = item.refineLevel + 1
  if (item.refineLevel >= item.refineMax || refineStonesOfLevel(inventory, level).length > 0)
    return null
  const describe = (stone: RefineStoneSource) => ({
    itemId: stone.itemId,
    name: stone.name,
    effect: refineRangesText(stone),
  })
  const heading = `Lv ${level} 精鍊石`
  const wanted = catalog.filter((stone) => stone.level === level)
  if (level === 1)
    return {
      heading,
      rows: wanted
        .filter((stone) => stone.drops.length > 0)
        .map((stone) => ({ ...describe(stone), drops: stone.drops, merge: null })),
    }
  const ofKind = (kind: number, stoneLevel: number) =>
    catalog.find((stone) => stone.kind === kind && stone.level === stoneLevel)
  const rows = wanted.flatMap((stone) => {
    const lower = ofKind(stone.kind, level - 1)
    if (lower === undefined) return []
    const owned = countInBag(inventory, lower.itemId)
    if (owned === 0 && (ofKind(stone.kind, 1)?.drops.length ?? 0) === 0) return []
    const stack = refineStonesOfLevel(inventory, level - 1).find(
      (candidate) => candidate.itemId === lower.itemId && candidate.quantity >= StonesPerPair,
    )
    return [
      {
        ...describe(stone),
        drops: [],
        merge: {
          text: `${lower.name} ${owned}/${StonesPerPair}`,
          stoneInventoryId: stack?.inventoryId ?? null,
        },
      },
    ]
  })
  const ready = (row: MissingStoneRow) => row.merge?.stoneInventoryId != null
  return { heading, rows: [...rows.filter(ready), ...rows.filter((row) => !ready(row))] }
}

export type HoleRow = {
  readonly hole: number
  readonly name: string
  readonly effect: string
  readonly filled: boolean
  // 孔圖：空孔或擲出加成對應的寶石色
  readonly gem: Gem | "empty"
  readonly open: boolean
}

export type GemRow = {
  readonly inventoryId: number
  readonly itemId: string
  readonly name: string
  readonly effect: string
  readonly owned: string
  readonly disabled: boolean
  readonly note: string | null
}

export type SocketCard = {
  readonly holes: readonly HoleRow[]
  readonly noHoleText: string | null
  readonly gems: readonly GemRow[]
  readonly noGemText: string | null
  readonly remover: {
    readonly name: string
    readonly detail: string
    readonly disabled: boolean
  } | null
  readonly drill: {
    readonly name: string
    readonly owned: string
    readonly rate: string
    readonly holes: string
    readonly disabled: boolean
  }
}

// 孔圖（格子、卡片共用）：每個孔是空孔或擲出加成對應的寶石色
export const holeGems = (item: InventoryItem): (Gem | "empty")[] =>
  Array.from({ length: Math.min(item.holes, MaxHoles) }, (_, index) => {
    const socket = item.sockets.find((candidate) => candidate.hole === index + 1)
    return socket === undefined ? "empty" : socketGem(socket.rolled)
  })

// openHole 從 1 起算；點空孔展開背包裡的魔石，點有魔石的孔展開拆下列
export const socketCard = (
  inventory: InventoryVo,
  item: InventoryItem,
  openHole: number | null,
): SocketCard => {
  const holeCount = Math.min(item.holes, MaxHoles)
  const opened = openHole !== null && openHole >= 1 && openHole <= holeCount ? openHole : null
  const socketAt = (hole: number) => item.sockets.find((socket) => socket.hole === hole) ?? null
  const holes = holeGems(item).map((gem, index) => {
    const hole = index + 1
    const socket = socketAt(hole)
    return {
      hole,
      name: socket?.stoneName ?? "空孔",
      effect: socket === null ? "" : bonusText(socket.rolled),
      filled: socket !== null,
      gem,
      open: hole === opened,
    }
  })
  const openFilled = opened !== null && socketAt(opened) !== null
  const openEmpty = opened !== null && !openFilled
  const gems = openEmpty
    ? stackRows(bagSlotsOf(inventory, "Stone").items).map(({ first, owned }) => {
        // 有種類的比種類（不論等級），沒有種類的比道具
        const kind = first.stone?.kind ?? null
        const duplicate = item.sockets.some((socket) =>
          kind === null ? socket.stoneId === first.itemId : socket.kind === kind,
        )
        return {
          inventoryId: first.inventoryId,
          itemId: first.itemId,
          name: first.name,
          effect: effectRow(first)?.text ?? "",
          owned: `持有 ${owned}`,
          disabled: duplicate,
          note: duplicate ? "這件已經鑲了一顆" : null,
        }
      })
    : []
  const removers = countInBag(inventory, ForgeTools.stoneRemover)
  const drillers = countInBag(inventory, ForgeTools.holeDriller)
  const full = holeCount >= MaxHoles
  return {
    holes,
    noHoleText: holeCount === 0 ? "沒有孔。" : null,
    gems,
    noGemText: openEmpty && gems.length === 0 ? "背包裡沒有魔石。" : null,
    remover: openFilled
      ? {
          name: ForgeToolNames.stoneRemover,
          detail: `持有 ${removers}・回收 ${RecoverPercent}%`,
          disabled: removers === 0,
        }
      : null,
    drill: {
      name: ForgeToolNames.holeDriller,
      owned: `持有 ${drillers}`,
      rate: full ? "孔已滿" : `成功率 ${DrillSuccessPercent}%`,
      holes: `${holeCount} / ${MaxHoles}`,
      disabled: full || drillers === 0,
    },
  }
}
