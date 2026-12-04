import type { Gem } from "./bag"
import { refineRangesText } from "./bagText"
import { DrillSuccessPercent, type ObtainedItemVo, type RecipeVo } from "./forge"
import type { RecipeCard, MergeCard } from "./forgeRecipes"
import { holeGems, type RefineCard, type SocketCard } from "./forgeCards"
import { nextLevelName, stoneSeries } from "./forgeRecipes"
import { formatNumber } from "./format"
import {
  bagItems,
  bonusLabels,
  bonusText,
  categoryLabel,
  errorMessage,
  ForgeToolNames,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  type StatBonus,
} from "./inventory"

// 鐵舖的結果彈窗內容、「再一次」那行與失敗文字（設計：ForgeFit 回饋 B）

// 超過這個次數不畫圓點，只寫次數
const MaxDots = 20

// 成＝成功；碎＝精鍊石、魔石或打孔石碎了；敗＝合成全部失敗
export type ResultStamp = "成" | "碎" | "敗"
export type ResultRow = {
  readonly label: string
  readonly value: string
  readonly tone: "gain" | "loss" | null
}
export type ResultPicture = {
  readonly itemId: string
  readonly name: string
  readonly category: ItemCategory
}
export type ResultGain = ResultPicture & { readonly quantity: string }

export type ForgeResultPopup = {
  readonly title: string
  readonly success: boolean
  readonly stamp: ResultStamp
  readonly hero: ResultPicture | null
  readonly step: { readonly from: string; readonly to: string; readonly note: string | null } | null
  readonly holes: readonly { readonly gem: Gem | "empty"; readonly glowing: boolean }[] | null
  readonly dots: readonly ("success" | "failure")[] | null
  readonly tally: string | null
  readonly gains: readonly ResultGain[]
  readonly rows: readonly ResultRow[]
}

const popup = (
  fields: Partial<ForgeResultPopup> & Pick<ForgeResultPopup, "title" | "success" | "stamp">,
): ForgeResultPopup => ({
  hero: null,
  step: null,
  holes: null,
  dots: null,
  tally: null,
  gains: [],
  rows: [],
  ...fields,
})

const row = (label: string, value: string, tone: ResultRow["tone"] = null): ResultRow => ({
  label,
  value,
  tone,
})
const pictureOf = (item: InventoryItem): ResultPicture => ({
  itemId: item.itemId,
  name: item.name,
  category: item.category,
})

// 身上或背包
export const findForgeItem = (inventory: InventoryVo, inventoryId: number) =>
  inventory.equipment.find(({ item }) => item.inventoryId === inventoryId)?.item ??
  bagItems(inventory).find((item) => item.inventoryId === inventoryId) ??
  null

const bonusDifference = (before: StatBonus, after: StatBonus): StatBonus =>
  Object.fromEntries(bonusLabels.map(({ key }) => [key, after[key] - before[key]])) as StatBonus

// 擲出的能力＝精鍊加成的前後差值
export const refineResult = (params: {
  before: InventoryItem
  after: InventoryItem
  success: boolean
  stoneName: string
  usedSafeStone: boolean
}): ForgeResultPopup => {
  const { before, after, success, stoneName, usedSafeStone } = params
  const from = `+${before.refineLevel}`
  if (success)
    return popup({
      title: "精鍊成功",
      success: true,
      stamp: "成",
      hero: pictureOf(before),
      step: { from, to: `+${after.refineLevel}`, note: null },
      rows: [
        row("擲出", bonusText(bonusDifference(before.refineBonus, after.refineBonus)), "gain"),
        row("加成合計", bonusText(after.refineBonus)),
        row("用掉", stoneName),
      ],
    })
  return popup({
    title: "精鍊失敗",
    success: false,
    stamp: "碎",
    hero: pictureOf(before),
    step: { from, to: from, note: "維持" },
    rows: usedSafeStone
      ? [row("碎了", ForgeToolNames.safeRefineStone, "loss"), row("還在", stoneName, "gain")]
      : [row("碎了", stoneName, "loss")],
  })
}

// 效果＝回應裡那個孔的擲出值
export const socketResult = (params: { after: InventoryItem; hole: number }): ForgeResultPopup => {
  const { after, hole } = params
  const socket = after.sockets.find((candidate) => candidate.hole === hole)
  return popup({
    title: "鑲嵌完成",
    success: true,
    stamp: "成",
    hero: pictureOf(after),
    holes: holeGems(after).map((gem, index) => ({ gem, glowing: index + 1 === hole })),
    rows: [
      row("鑲上", socket?.stoneName ?? ""),
      row("效果", socket === undefined ? "" : bonusText(socket.rolled), "gain"),
    ],
  })
}

export const unsocketResult = (params: {
  stoneId: string
  stoneName: string
  recovered: boolean
}): ForgeResultPopup => {
  const { stoneId, stoneName, recovered } = params
  return popup({
    title: recovered ? "魔石回收了" : "魔石碎了",
    success: recovered,
    stamp: recovered ? "成" : "碎",
    hero: { itemId: stoneId, name: stoneName, category: "Stone" },
    rows: [
      recovered ? row("回收", "回到背包", "gain") : row("碎了", stoneName, "loss"),
      row("用掉", ForgeToolNames.stoneRemover),
    ],
  })
}

export const drillResult = (params: {
  before: InventoryItem
  success: boolean
}): ForgeResultPopup => {
  const { before, success } = params
  const from = `孔 ${before.holes}`
  return popup({
    title: success ? "鑽孔成功" : "鑽孔失敗",
    success,
    stamp: success ? "成" : "碎",
    hero: pictureOf(before),
    step: success
      ? { from, to: `孔 ${before.holes + 1}`, note: null }
      : { from, to: from, note: "維持" },
    rows: [
      success
        ? row("用掉", ForgeToolNames.holeDriller)
        : row("碎了", ForgeToolNames.holeDriller, "loss"),
    ],
  })
}

// 材料照次數全扣；錢只收成功的
export const synthesisResult = (params: {
  recipe: RecipeVo
  successes: number
  attempts: number
  cost: number
}): ForgeResultPopup => {
  const { recipe, successes, attempts, cost } = params
  const success = successes > 0
  const result = {
    itemId: recipe.resultItemId,
    name: recipe.resultName,
    category: recipe.resultCategory,
  }
  return popup({
    title: success ? "合成結果" : "合成失敗",
    success,
    stamp: success ? "成" : "敗",
    hero: success ? null : result,
    dots:
      attempts <= MaxDots
        ? Array.from({ length: attempts }, (_, index) =>
            index < successes ? "success" : "failure",
          )
        : null,
    tally: `成功 ${successes}\u3000失敗 ${attempts - successes}`,
    gains: success ? [{ ...result, quantity: `×${successes * recipe.resultQuantity}` }] : [],
    rows: [
      ...recipe.materials.map((material, index) =>
        row(index === 0 ? "用掉" : "", `${material.name} ×${material.quantity * attempts}`),
      ),
      row("花費", formatNumber(cost)),
    ],
  })
}

// 得到的那顆從新背包找（高一級、同名系列）；找不到時用原本那顆的圖
export const sameMergeResult = (params: {
  stone: InventoryItem
  pairs: number
  after: InventoryVo
}): ForgeResultPopup => {
  const { stone, pairs, after } = params
  const nextLevel = (stone.refineStoneLevel ?? 0) + 1
  const name = nextLevelName(stone, nextLevel)
  const gained =
    bagItems(after).find((item) => item.category === "RefineStone" && item.name === name) ?? null
  return popup({
    title: "合成完成",
    success: true,
    stamp: "成",
    gains: [
      {
        itemId: gained?.itemId ?? stone.itemId,
        name,
        category: "RefineStone",
        quantity: `×${pairs}`,
      },
    ],
    rows: [
      row("用掉", `${stone.name} ×${pairs * 2}`),
      ...(gained === null ? [] : [row("效果", refineRangesText(gained), "gain")]),
    ],
  })
}

export const crossMergeResult = (params: {
  firstName: string
  secondName: string
  pairs: number
  obtained: readonly ObtainedItemVo[]
}): ForgeResultPopup => {
  const { firstName, secondName, pairs, obtained } = params
  return popup({
    title: "異類合成",
    success: true,
    stamp: "成",
    gains: obtained.map((item) => ({
      itemId: item.itemId,
      name: item.name,
      category: "RefineStone",
      quantity: `×${item.quantity}`,
    })),
    rows: [row("用掉", `${firstName} ×${pairs}`), row("", `${secondName} ×${pairs}`)],
  })
}

// 「再一次」：跟卡片同一套數字；做不了時按鈕停用、那行寫原因
export type AgainLine = {
  readonly label: string
  readonly next: string
  readonly disabled: boolean
}

// 上一次用的那種用完、下一次改用別種時，那行最後寫「・改用 X」
const switchedTo = (name: string | null, changed: boolean) =>
  name !== null && changed ? `・改用 ${name}` : ""

// 上一次精鍊用了什麼：精鍊石換種類、安全精鍊石用完時，那行寫出來
export type UsedForRefine = { readonly stoneName: string; readonly safeStone: boolean }

export const refineAgain = (
  card: RefineCard,
  item: InventoryItem,
  used: UsedForRefine,
): AgainLine => {
  const label = "再精鍊"
  if (card.rate === null) return { label, next: `已達上限 +${item.refineMax}`, disabled: true }
  if (card.emptyText !== null) return { label, next: card.emptyText, disabled: true }
  const stone = card.selectedStone
  const switched = switchedTo(
    stone?.name ?? null,
    stone !== null && stoneSeries(stone.name) !== stoneSeries(used.stoneName),
  )
  const unprotected =
    used.safeStone && !card.safeStone.on ? `・沒有${ForgeToolNames.safeRefineStone}了` : ""
  return {
    label,
    next: `下一次\u3000${card.current} → ${card.next}・${card.rate}${switched}${unprotected}`,
    disabled: false,
  }
}

export const drillAgain = (card: SocketCard): AgainLine => {
  const label = "再鑽孔"
  if (card.drill.rate === "孔已滿") return { label, next: "孔已滿", disabled: true }
  if (card.drill.disabled)
    return { label, next: `${ForgeToolNames.holeDriller}用完了`, disabled: true }
  return {
    label,
    next: `下一次\u3000${card.drill.owned}・成功率 ${DrillSuccessPercent}%`,
    disabled: false,
  }
}

export const synthesisAgain = (card: RecipeCard): AgainLine => {
  const label = "再合成"
  if (card.lockText !== null) return { label, next: card.lockText, disabled: true }
  if (card.maximum === 0)
    return {
      label,
      next: card.materials.some((material) => material.short) ? "材料不夠了" : "金錢不夠了",
      disabled: true,
    }
  return { label, next: `下一次\u3000${card.count} 次・最多 ${card.cost}`, disabled: false }
}

// 精鍊石用完時卡片已關，傳 null；usedPartnerItemId 是上一次異類合成的對象（同類傳 null）
export const mergeAgain = (card: MergeCard | null, usedPartnerItemId: string | null): AgainLine => {
  const label = "再合成"
  if (card === null || card.sealDisabled) return { label, next: "精鍊石不夠了", disabled: true }
  const partner = card.partner
  const switched = switchedTo(
    partner?.name ?? null,
    partner !== null && usedPartnerItemId !== null && partner.itemId !== usedPartnerItemId,
  )
  return { label, next: `下一次\u3000${card.pairs} 組・${card.used}${switched}`, disabled: false }
}

const ConnectionFailedText = "連線失敗"

// reasons 為 null 表示沒連到伺服器；背包滿時依放進去的分類
export const forgeFailureText = (
  reasons: readonly string[] | null,
  bagCategory: ItemCategory | null,
) => {
  if (reasons === null) return ConnectionFailedText
  if (reasons.includes("BAG_FULL") && bagCategory !== null)
    return `哎呀，${categoryLabel(bagCategory)}的格子已經滿了……`
  return errorMessage(reasons)
}
