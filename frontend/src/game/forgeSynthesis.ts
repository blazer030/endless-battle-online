import { countInBag, MaxRefineStoneLevel, type RecipeMaterial, type RecipeVo } from "./forge"
import { placedFailures } from "./equipmentActivity"
import { zeroBonus } from "./equipmentStats"
import type { ForgeData } from "./forgePlaces"
import {
  isLocked,
  lockText,
  makeCount,
  neededPerAttempt,
  recipesOf,
  type RecipeBookmarkId,
} from "./forgeRecipeRules"
import { LowRatePercent, stoneSeries } from "./forgeRules"
import { bonusTags, rangeTags, stoneTags, textTag, type ForgeTag } from "./forgeTags"
import { formatNumber } from "./format"
import { isEquipment, requirementStats } from "./inventory"
import { statLabel } from "./stats"

// 合成：六個分頁的配方列與配方頁（規格 forge-screen）

export const refineStoneLevels: readonly number[] = Array.from(
  { length: MaxRefineStoneLevel },
  (_, index) => index + 1,
)

export const makeableCount = (recipe: RecipeVo, { inventory, character }: ForgeData) =>
  isLocked(recipe) ? 0 : makeCount(recipe, inventory, character.money)

export const recipesInTab = (data: ForgeData, tab: RecipeBookmarkId, level: number) =>
  tab === "refineStone"
    ? data.stoneRecipes.filter(({ result }) => result.refine?.level === level)
    : recipesOf(data.recipes, tab)

export const lowestMakeableLevel = (data: ForgeData) =>
  refineStoneLevels.find((level) =>
    recipesInTab(data, "refineStone", level).some((recipe) => makeableCount(recipe, data) > 0),
  ) ?? 1

export const resultTitle = ({ resultName, resultQuantity }: RecipeVo) =>
  resultQuantity > 1 ? `${resultName} ×${resultQuantity}` : resultName

const statTags = ({ resultCategory, result }: RecipeVo): ForgeTag[] => {
  if (isEquipment(resultCategory)) return bonusTags(result.bonus)
  if (result.refine !== null) return rangeTags(result.refine.refineRanges)
  return stoneTags(result.stone)
}

export type MaterialRow = {
  readonly material: RecipeMaterial
  readonly name: string
  readonly amount: string
  readonly short: boolean
}

// 同一種材料寫兩條時，夠不夠用加總判斷
const materialRows = (recipe: RecipeVo, { inventory }: ForgeData): MaterialRow[] => {
  const needed = neededPerAttempt(recipe)
  return recipe.materials.map((material) => {
    const owned = countInBag(inventory, material.itemId)
    return {
      material,
      name: material.name,
      amount: `${formatNumber(owned)}/${formatNumber(material.quantity)}`,
      short: owned < (needed.get(material.itemId) ?? material.quantity),
    }
  })
}

const StoneNameSuffix = /精鍊石LV\d+$/

export type RecipeRow = {
  readonly name: string
  readonly side: string
  readonly low: boolean
  readonly tags: readonly ForgeTag[]
  readonly materials: readonly MaterialRow[]
  readonly makeable: string | null
  readonly lockText: string | null
}

export const recipeRow = (recipe: RecipeVo, data: ForgeData): RecipeRow => {
  const count = makeableCount(recipe, data)
  // 用幾種精鍊石合成的，一列放不下全名
  const isCombination = new Set(recipe.materials.map(({ name }) => stoneSeries(name))).size > 1
  return {
    name: resultTitle(recipe),
    side: `${recipe.successRate}%`,
    low: recipe.successRate < LowRatePercent,
    tags: statTags(recipe),
    materials: materialRows(recipe, data).map((row) =>
      isCombination && recipe.resultCategory === "RefineStone"
        ? { ...row, name: row.name.replace(StoneNameSuffix, "") }
        : row,
    ),
    makeable: count > 0 ? `可以做 ${formatNumber(count)}` : null,
    lockText: lockText(recipe),
  }
}

export type RecipeRequirement = {
  readonly name: string
  readonly value: number
  readonly unmet: boolean
}

// 跟背包詳情同一套：換上這件之後能力夠不夠
const requirementsOf = (recipe: RecipeVo, { character, inventory }: ForgeData) => {
  const { requires } = recipe.result
  const failures = placedFailures(
    {
      ...recipe.result,
      category: recipe.resultCategory,
      jobId: null,
      refineBonus: zeroBonus,
      sockets: [],
    },
    character,
    inventory,
  )
  return requirementStats
    .filter((stat) => requires[stat] > 0)
    .map((stat): RecipeRequirement => ({
      name: statLabel(stat),
      value: requires[stat],
      unmet: failures.includes(stat),
    }))
}

// 有 reason 就不能做
type RecipeBar = { readonly text: string } | { readonly reason: string }

const barOf = (recipe: RecipeVo, data: ForgeData, materials: readonly MaterialRow[]): RecipeBar => {
  const locked = lockText(recipe)
  if (locked !== null) return { reason: locked }
  if (materials.some(({ short }) => short)) return { reason: "材料不足" }
  const count = makeableCount(recipe, data)
  return count > 0 ? { text: `可以做 ${formatNumber(count)} 次` } : { reason: "金錢不足" }
}

export const recipePage = (recipe: RecipeVo, data: ForgeData) => {
  const equipment = isEquipment(recipe.resultCategory)
  const { holes, refineMax } = recipe.result
  const materials = materialRows(recipe, data)
  return {
    name: resultTitle(recipe),
    side: `${recipe.successRate}%`,
    low: recipe.successRate < LowRatePercent,
    tags: equipment
      ? [...statTags(recipe), textTag(`${holes} 孔`), textTag(`精鍊上限 +${refineMax}`)]
      : statTags(recipe),
    requirements: equipment ? requirementsOf(recipe, data) : [],
    materials,
    bar: barOf(recipe, data, materials),
  }
}
