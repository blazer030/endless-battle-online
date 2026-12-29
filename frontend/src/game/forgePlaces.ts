import type { CharacterVo } from "./character"
import type { RecipeVo, RefineStoneSource } from "./forge"
import { findForgeItem, type EquipmentList } from "./forgeRules"
import type { InventoryVo } from "./inventory"

// 鐵舖打開時讀的五樣
export type ForgeData = {
  readonly character: CharacterVo
  readonly inventory: InventoryVo
  readonly recipes: readonly RecipeVo[]
  readonly stoneRecipes: readonly RecipeVo[]
  readonly refineStones: readonly RefineStoneSource[]
}

export type ForgeList = EquipmentList | "synthesis"

export const forgeLists: readonly { readonly id: ForgeList; readonly name: string }[] = [
  { id: "refine", name: "精鍊" },
  { id: "socket", name: "鑲嵌" },
  { id: "synthesis", name: "合成" },
]
export const forgeListName = (list: ForgeList) =>
  forgeLists.find(({ id }) => id === list)?.name ?? list

// 入口底下的層次，一層疊一層，最後一個是正在看的；空的就是入口。返回一次退一層
export type ForgePlace =
  | { readonly kind: "list"; readonly list: ForgeList }
  | { readonly kind: "equipment"; readonly list: EquipmentList; readonly inventoryId: number }
  // hole 從 1 起
  | { readonly kind: "hole"; readonly inventoryId: number; readonly hole: number }
  | { readonly kind: "recipe"; readonly recipeId: string }

export const findRecipe = (data: ForgeData, recipeId: string) =>
  [...data.recipes, ...data.stoneRecipes].find(({ id }) => id === recipeId) ?? null

// 返回鈕寫的是退一層會到哪裡
// 從任務板來的（arrived）第一張就是配方頁，再退就回任務板
export const backLabel = (
  places: readonly ForgePlace[],
  data: ForgeData | null,
  arrived = false,
) => {
  if (arrived && places.length <= 1) return "任務板"
  if (places.length === 0) return "市集"
  const current = places[places.length - 1]
  const previous = places.at(-2)
  if (previous === undefined) return "鐵舖"
  if (previous.kind === "recipe") return "上一張"
  if (current.kind === "hole" && data !== null)
    return findForgeItem(data.inventory, current.inventoryId)?.name ?? forgeListName("socket")
  return previous.kind === "hole" ? forgeListName("socket") : forgeListName(previous.list)
}

const exists = (place: ForgePlace, data: ForgeData) => {
  switch (place.kind) {
    case "list":
      return true
    case "equipment":
    case "hole":
      return findForgeItem(data.inventory, place.inventoryId) !== null
    case "recipe":
      return findRecipe(data, place.recipeId) !== null
  }
}

// 在商店賣掉了正在看的那件時，退到它前面那一層
export const existingPlaces = (places: readonly ForgePlace[], data: ForgeData | null) => {
  if (data === null) return places
  const missing = places.findIndex((place) => !exists(place, data))
  return missing < 0 ? places : places.slice(0, missing)
}
