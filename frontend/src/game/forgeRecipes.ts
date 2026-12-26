import { refineRangesText, stoneEffect, type EffectRow } from "./bagText"
import {
  countInBag,
  MaxRefineStoneLevel,
  MaxSynthesisAttempts,
  type ItemSources,
  type RecipeVo,
} from "./forge"
import { formatNumber, formatSigned } from "./format"
import {
  bagItems,
  bagSlotsOf,
  bonusLabels,
  isEquipment,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
  requirementStats,
} from "./inventory"
import { statLabel } from "./stats"

// 合成帳簿的配方書籤、配方列、配方卡與精鍊石合成卡（設計：ForgeFit）

export type RecipeBookmarkId = "stone" | "weapon" | "armor" | "accessory" | "other" | "refineStone"

export const recipeBookmarks: readonly { readonly id: RecipeBookmarkId; readonly label: string }[] =
  [
    { id: "stone", label: "魔石" },
    { id: "weapon", label: "武器" },
    { id: "armor", label: "防具" },
    { id: "accessory", label: "飾品" },
    { id: "other", label: "其他" },
    { id: "refineStone", label: "精鍊石" },
  ]

const bookmarkCategories: Record<
  Exclude<RecipeBookmarkId, "other" | "refineStone">,
  readonly ItemCategory[]
> = {
  stone: ["Stone"],
  weapon: ["Weapon"],
  armor: ["Head", "Body", "Hand", "Foot"],
  accessory: ["Accessory"],
}
const groupedCategories = new Set(Object.values(bookmarkCategories).flat())

// 照內容順序；「其他」收前面四個書籤以外的分類
export const recipesOf = (recipes: readonly RecipeVo[], bookmark: RecipeBookmarkId): RecipeVo[] => {
  if (bookmark === "refineStone") return []
  if (bookmark === "other")
    return recipes.filter((recipe) => !groupedCategories.has(recipe.resultCategory))
  const categories = bookmarkCategories[bookmark]
  return recipes.filter((recipe) => categories.includes(recipe.resultCategory))
}

const isLocked = (recipe: RecipeVo) =>
  recipe.requiredMission !== null && !recipe.requiredMission.completed
const lockText = (recipe: RecipeVo) =>
  isLocked(recipe) && recipe.requiredMission !== null
    ? `需完成「${recipe.requiredMission.title}」`
    : null

// 每次要用掉的量：同一種材料寫好幾條時加總（同後端）
const neededPerAttempt = (recipe: RecipeVo) => {
  const needed = new Map<string, number>()
  for (const material of recipe.materials)
    needed.set(material.itemId, (needed.get(material.itemId) ?? 0) + material.quantity)
  return needed
}

// 錢以全部成功估；材料不論成敗都會用掉；只算背包
export const makeCount = (recipe: RecipeVo, inventory: InventoryVo, money: number) =>
  Math.min(
    MaxSynthesisAttempts,
    Math.floor(money / recipe.costPerAttempt),
    ...Array.from(neededPerAttempt(recipe), ([itemId, quantity]) =>
      Math.floor(countInBag(inventory, itemId) / quantity),
    ),
  )

const materialsShort = (recipe: RecipeVo, inventory: InventoryVo, attempts: number) =>
  Array.from(neededPerAttempt(recipe)).some(
    ([itemId, quantity]) => countInBag(inventory, itemId) < quantity * attempts,
  )

export type RecipeRow = {
  // 列的名稱：成品、成功率，鎖定的加任務
  readonly ariaLabel: string
  readonly quantityLabel: string | null
  readonly materials: readonly { readonly text: string; readonly short: boolean }[]
  readonly rate: string
  readonly status: string | null
  readonly dimmed: boolean
  readonly lockText: string | null
}

export const recipeRow = (recipe: RecipeVo, inventory: InventoryVo, money: number): RecipeRow => {
  const count = makeCount(recipe, inventory, money)
  const locked = isLocked(recipe)
  const status = locked
    ? null
    : count > 0
      ? `可做 ${count}`
      : materialsShort(recipe, inventory, 1)
        ? "材料不足"
        : "金錢不足"
  const lock = lockText(recipe)
  const needed = neededPerAttempt(recipe)
  return {
    ariaLabel: `${recipe.resultName}，成功率 ${recipe.successRate}%${lock === null ? "" : `，${lock}`}`,
    quantityLabel: recipe.resultQuantity > 1 ? `×${recipe.resultQuantity}` : null,
    materials: recipe.materials.map((material) => {
      const owned = countInBag(inventory, material.itemId)
      return {
        text: `${material.name} ${owned}/${material.quantity}`,
        short: owned < (needed.get(material.itemId) ?? material.quantity),
      }
    }),
    rate: `${recipe.successRate}%`,
    status,
    dimmed: locked || count === 0,
    lockText: lock,
  }
}

export type RecipeCard = {
  readonly rate: string
  readonly materials: readonly {
    readonly itemId: string
    readonly name: string
    // 持有/需要（配方的數量 × 次數）
    readonly count: string
    readonly short: boolean
    readonly sources: ItemSources
  }[]
  readonly count: number
  readonly maximum: number
  readonly cost: string
  readonly sealDisabled: boolean
  readonly lockText: string | null
}

// 只有成功的次數收錢：一定成功的寫確定的數字，不到 100% 的從 0 寫起
const costText = (recipe: RecipeVo, attempts: number) => {
  const highest = formatNumber(recipe.costPerAttempt * attempts)
  return recipe.successRate >= 100 ? highest : `0～${highest}`
}

// 次數夾在 1～可做次數；做不了時停在 1
const clampCount = (count: number, maximum: number) => Math.max(1, Math.min(count, maximum))

export const recipeCard = (
  recipe: RecipeVo,
  inventory: InventoryVo,
  money: number,
  count: number,
): RecipeCard => {
  const maximum = makeCount(recipe, inventory, money)
  const attempts = clampCount(count, maximum)
  const needed = neededPerAttempt(recipe)
  return {
    rate: `成功率 ${recipe.successRate}%`,
    materials: recipe.materials.map((material) => {
      const owned = countInBag(inventory, material.itemId)
      return {
        itemId: material.itemId,
        name: material.name,
        count: `${owned}/${material.quantity * attempts}`,
        short: owned < (needed.get(material.itemId) ?? material.quantity) * attempts,
        sources: material.sources,
      }
    }),
    count: attempts,
    maximum,
    cost: costText(recipe, attempts),
    sealDisabled: isLocked(recipe) || maximum === 0,
    lockText: lockText(recipe),
  }
}

export type ResultDetails = {
  readonly stats: readonly { readonly label: string; readonly value: string }[]
  // 裝備那一行：需要、孔數、精鍊上限；不是裝備時沒有
  readonly equipment: readonly string[]
  readonly effect: EffectRow | null
}

// 成品的能力：裝備列每一項與條件，魔石寫鑲嵌效果，其他的沒有
export const resultDetails = (recipe: RecipeVo): ResultDetails | null => {
  const { result } = recipe
  if (recipe.resultCategory === "Stone")
    return { stats: [], equipment: [], effect: stoneEffect(result) }
  if (!isEquipment(recipe.resultCategory)) return null
  const requirements = requirementStats
    .filter((stat) => result.requires[stat] > 0)
    .map((stat) => `${statLabel(stat)} ${result.requires[stat]}`)
  return {
    stats: bonusLabels
      .filter(({ key }) => result.bonus[key] !== 0)
      .map(({ key, label }) => ({ label, value: formatSigned(result.bonus[key]) })),
    equipment: [
      `需要 ${requirements.length === 0 ? "無" : requirements.join("、")}`,
      `${result.holes} 孔`,
      `精鍊上限 +${result.refineMax}`,
    ],
    effect: null,
  }
}

export type RefineStoneRow = {
  readonly stone: InventoryItem
  readonly ariaLabel: string
  readonly effect: string
  readonly owned: string
}

// 依等級、再依種類（內容順序）排；同類合成從同一格扣，所以一格一列
const byLevelThenKind = (left: InventoryItem, right: InventoryItem) =>
  (left.refineStoneLevel ?? 0) - (right.refineStoneLevel ?? 0) ||
  left.contentOrder - right.contentOrder

const refineStones = (inventory: InventoryVo) =>
  [...bagSlotsOf(inventory, "RefineStone").items].sort(byLevelThenKind)

export const refineStoneRows = (inventory: InventoryVo): RefineStoneRow[] =>
  refineStones(inventory).map((stone) => ({
    stone,
    ariaLabel: `${stone.name}，持有 ${stone.quantity}`,
    effect: refineRangesText(stone),
    owned: `持有 ${stone.quantity}`,
  }))

export const findStack = (inventory: InventoryVo, inventoryId: number) =>
  bagItems(inventory).find((item) => item.inventoryId === inventoryId) ?? null

export type MergeMode = "same" | "cross"
export type MergeSelection = {
  readonly mode: MergeMode
  // 異類合成的另一格（inventoryId）
  readonly partnerId: number | null
  readonly pairs: number
}

export type MergeCard = {
  readonly sameDisabledNote: string | null
  readonly crossDisabledNote: string | null
  readonly partners: readonly { readonly stone: InventoryItem; readonly selected: boolean }[]
  readonly noPartnerText: string | null
  readonly result: string
  readonly resultNote: string | null
  readonly resultQuantity: string | null
  readonly pairs: number
  readonly maximum: number
  readonly used: string
  readonly partner: InventoryItem | null
  readonly sealDisabled: boolean
}

// 同類合成一組用掉幾顆
export const StonesPerPair = 2
const LevelSuffix = /LV(\d+)$/

// 同一種精鍊石不分等級的名稱（白精鍊石LV2 → 白精鍊石）
export const stoneSeries = (name: string) => name.replace(LevelSuffix, "")

// 精鍊石名稱都以「LV{等級}」結尾；前端沒有道具表，高一級的名稱從目前的推
export const nextLevelName = (stone: InventoryItem, nextLevel: number) =>
  LevelSuffix.test(stone.name)
    ? stone.name.replace(LevelSuffix, `LV${nextLevel}`)
    : `Lv ${nextLevel} 精鍊石`

// 合成不收錢；同類上限 ⌊持有/2⌋，異類上限取兩格較少的。
// 異類對象那格不見時，先改選上一次同一種（lastPartnerItemId）的另一格，沒有才選第一種
export const mergeCard = (
  inventory: InventoryVo,
  stone: InventoryItem,
  selection: MergeSelection,
  lastPartnerItemId: string | null = null,
): MergeCard => {
  const level = stone.refineStoneLevel ?? 0
  const sameDisabledNote = level >= MaxRefineStoneLevel ? "已是最高級" : null
  const crossDisabledNote = level <= 1 ? "Lv 2 起" : null
  const candidates =
    crossDisabledNote === null
      ? refineStones(inventory).filter(
          (other) => other.refineStoneLevel === level && other.itemId !== stone.itemId,
        )
      : []
  if (selection.mode === "same") {
    const maximum = sameDisabledNote === null ? Math.floor(stone.quantity / StonesPerPair) : 0
    const pairs = clampCount(selection.pairs, maximum)
    return {
      sameDisabledNote,
      crossDisabledNote,
      partners: [],
      noPartnerText: null,
      result: nextLevelName(stone, level + 1),
      resultNote: null,
      resultQuantity: `×${pairs}`,
      pairs,
      maximum,
      used: `用掉 ${pairs * StonesPerPair} 顆`,
      partner: null,
      sealDisabled: maximum === 0,
    }
  }
  const partner =
    candidates.find((other) => other.inventoryId === selection.partnerId) ??
    candidates.find((other) => other.itemId === lastPartnerItemId) ??
    candidates[0] ??
    null
  const maximum = partner === null ? 0 : Math.min(stone.quantity, partner.quantity)
  const pairs = clampCount(selection.pairs, maximum)
  return {
    sameDisabledNote,
    crossDisabledNote,
    partners: candidates.map((other) => ({ stone: other, selected: other === partner })),
    noPartnerText:
      crossDisabledNote === null && candidates.length === 0
        ? `背包裡沒有其他 Lv ${level} 精鍊石。`
        : null,
    result: `Lv ${level - 1} 精鍊石`,
    resultNote: "種類隨機（不會是這兩種）",
    resultQuantity: null,
    pairs,
    maximum,
    used: `兩種各用掉 ${pairs} 顆`,
    partner,
    sealDisabled: maximum === 0,
  }
}
