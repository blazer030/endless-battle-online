import type { DropPlace, ItemSources } from "./forge"

// 材料與精鍊石的取得方式怎麼列，以及點了要去哪裡（規格 forge-screen「Material sources on the recipe card」）

// 點下去要直接打開的地方；配方留在鐵舖裡，不算
export type SourceTarget =
  | { readonly kind: "place"; readonly placeId: number; readonly subPlace: number | null }
  | { readonly kind: "shop"; readonly level: number; readonly itemId: string }
  | { readonly kind: "honour"; readonly exchangeId: string }

const MaxListedDrops = 4
const FoldedDrops = 3

export type DropList = { readonly shown: readonly DropPlace[]; readonly moreText: string | null }

// 超過 4 個地點先列 3 個，其餘收成一顆按鈕，按了全部列出
export const dropList = (drops: readonly DropPlace[], expanded: boolean): DropList =>
  expanded || drops.length <= MaxListedDrops
    ? { shown: drops, moreText: null }
    : { shown: drops.slice(0, FoldedDrops), moreText: `其他 ${drops.length - FoldedDrops} 處` }

export const hasNoSource = (sources: ItemSources) =>
  sources.drops.length === 0 &&
  sources.shop === null &&
  sources.honour === null &&
  sources.recipeId === null
