import type { DropPlace, ItemSources } from "./forge"
import { formatNumber } from "./format"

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

// 按了會去哪裡：外面的地方、換到那張配方、就地展開，或只是文字
export type SourceAction =
  | SourceTarget
  | { readonly kind: "recipe"; readonly recipeId: string }
  | { readonly kind: "expand" }

export type SourceEntry = {
  readonly text: string
  // 按鈕裡較小的字
  readonly level?: string
  // 按鈕後面的字
  readonly after?: string
  readonly target: SourceAction | null
}
export type SourceLine = { readonly label: string; readonly entries: readonly SourceEntry[] }

// 一種取得方式一行，沒有的不列
export const sourceLines = (
  itemId: string,
  { drops, shop, honour, recipeIds, boxes }: ItemSources,
  expanded: boolean,
): SourceLine[] => {
  const { shown, moreText } = dropList(drops, expanded)
  const lines: SourceLine[] = [
    {
      label: "掉落",
      entries: [
        ...shown.map(({ placeId, placeName, subPlace, recommendedMinimum }): SourceEntry => ({
          text: placeName,
          level: `Lv ${recommendedMinimum}`,
          target: { kind: "place", placeId, subPlace },
        })),
        ...(moreText === null ? [] : [{ text: moreText, target: { kind: "expand" } } as const]),
      ],
    },
    {
      label: "商店",
      entries:
        shop === null
          ? []
          : [
              {
                text: `Lv ${shop.level}`,
                after: `${formatNumber(shop.price)} 金錢`,
                target: { kind: "shop", level: shop.level, itemId },
              },
            ],
    },
    {
      label: "兌換",
      entries:
        honour === null
          ? []
          : [{ text: "勳章所", target: { kind: "honour", exchangeId: honour.exchangeId } }],
    },
    {
      label: "合成",
      entries: recipeIds.map((recipeId, index) => ({
        text: recipeIds.length > 1 ? `配方${index + 1}` : "配方",
        target: { kind: "recipe", recipeId },
      })),
    },
    {
      label: "開出",
      entries: boxes.map((box) => ({
        text: box.name,
        after: "種類隨機",
        target: box.honour === null ? null : { kind: "honour", exchangeId: box.honour.exchangeId },
      })),
    },
  ]
  return lines.filter(({ entries }) => entries.length > 0)
}
