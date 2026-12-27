import { countInBag, MaxSynthesisAttempts, type RecipeVo } from "./forge"
import { formatNumber } from "./format"
import type { InventoryVo, ItemCategory } from "./inventory"

// 配方的分類、可以做幾次、花費與任務鎖定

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

export const isLocked = (recipe: RecipeVo) =>
  recipe.requiredMission !== null && !recipe.requiredMission.completed
export const lockText = (recipe: RecipeVo) =>
  isLocked(recipe) && recipe.requiredMission !== null
    ? `需完成「${recipe.requiredMission.title}」`
    : null

// 每次要用掉的量：同一種材料寫好幾條時加總（同後端）
export const neededPerAttempt = (recipe: RecipeVo) => {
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

export const materialsShort = (recipe: RecipeVo, inventory: InventoryVo, attempts: number) =>
  Array.from(neededPerAttempt(recipe)).some(
    ([itemId, quantity]) => countInBag(inventory, itemId) < quantity * attempts,
  )

// 只有成功的次數收錢：一定成功的寫確定的數字，不到 100% 的從 0 寫起
export const costText = (recipe: RecipeVo, attempts: number) => {
  const highest = formatNumber(recipe.costPerAttempt * attempts)
  return recipe.successRate >= 100 ? highest : `0～${highest}`
}

// 次數夾在 1～可做次數；做不了時停在 1
export const clampCount = (count: number, maximum: number) => Math.max(1, Math.min(count, maximum))
