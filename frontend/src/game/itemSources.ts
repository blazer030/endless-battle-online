import type { ItemSources } from "./forge"
import { formatNumber } from "./format"

// 材料與精鍊石的取得方式怎麼列，以及點了要去哪裡（規格 forge-screen「Sources of materials and refine stones」）

// 點下去要直接打開的地方；配方留在鐵舖裡，不算
export type SourceTarget =
  | { readonly kind: "place"; readonly placeId: number; readonly subPlace: number | null }
  | { readonly kind: "shop"; readonly level: number; readonly itemId: string }
  | { readonly kind: "honour"; readonly exchangeId: string }

// 打開取得方式的畫面；那些地方的返回鈕寫它
export type SourceVisitor = "鐵舖" | "任務板"

// 離開這一列會去的地方
export type SourceDestination =
  SourceTarget | { readonly kind: "recipe"; readonly recipeId: string }
// 按了會去哪裡：外面的地方、換到那張配方、就地展開，或只是文字
export type SourceAction = SourceDestination | { readonly kind: "expand" }

export type SourceEntry = {
  readonly text: string
  // 按鈕裡較小的字
  readonly level?: string
  // 按鈕後面的字
  readonly after?: string
  readonly target: SourceAction | null
}
export type SourceLine = { readonly label: string; readonly entries: readonly SourceEntry[] }

const MaxListedPlaces = 4
const FoldedPlaces = 3

// 超過 4 個地點先列 3 個，其餘收成一顆按鈕，按了全部列出
export const placeLine = (
  label: string,
  places: readonly SourceEntry[],
  expanded: boolean,
): SourceLine => ({
  label,
  entries:
    expanded || places.length <= MaxListedPlaces
      ? places
      : [
          ...places.slice(0, FoldedPlaces),
          { text: `其他 ${places.length - FoldedPlaces} 處`, target: { kind: "expand" } },
        ],
})

// 一種取得方式一行，沒有的不列
export const sourceLines = (
  itemId: string,
  { drops, shop, honour, recipeIds, boxes }: ItemSources,
  expanded: boolean,
): SourceLine[] => {
  const lines: SourceLine[] = [
    placeLine(
      "掉落",
      drops.map(({ placeId, placeName, subPlace, recommendedMinimum }) => ({
        text: placeName,
        level: `Lv ${recommendedMinimum}`,
        target: { kind: "place", placeId, subPlace },
      })),
      expanded,
    ),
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
