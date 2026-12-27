import { detailRequirements, effectRow } from "./bagText"
import type { Wearer } from "./equipmentActivity"
import type { BonusSources } from "./jobBonus"
import {
  bonusText,
  categoryLabel,
  failureText,
  isEquipment,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "./inventory"
import { maxQuantity } from "./shop"

// 只有翻書菜單、紙頁與購買卡用的（設計：ShopFit）

type MenuLines = { readonly openLine: string; readonly closeLine: string }

const menuLines: Readonly<Record<number, MenuLines>> = {
  1: { openLine: "請慢慢挑～", closeLine: "謝謝光臨，\n下次再來喔！" },
  2: { openLine: "看仔細點。", closeLine: "用壞了再來找我。" },
  3: { openLine: "請過目。", closeLine: "願月光照亮你的路。" },
  4: { openLine: "挑吧，別客氣。", closeLine: "路上小心，\n別逞強。" },
  5: { openLine: "嘿嘿，看中哪個？", closeLine: "用的時候可別\n炸到自己唷～" },
  6: { openLine: "本商會的目錄，請。", closeLine: "期待您再度光臨。" },
  7: { openLine: "……看吧。", closeLine: "活著回來。" },
}

// 菜單翻開與闔上時店長說的
export const menuLinesOf = (level: number): MenuLines => menuLines[level] ?? menuLines[1]

// 櫃檯上闔著的菜單：624 高時 top 356，每高 1 下移 0.1795
const MenuTopAtBase = 356
const MenuTopPerPixel = 0.1795
const BaseStageHeight = 624
export const menuTop = (stageHeight: number) =>
  MenuTopAtBase + (stageHeight - BaseStageHeight) * MenuTopPerPixel

// 裝備：加成（孔畫在圖上）；其他沿用背包的效果文字；材料沒有
export const rowEffect = (item: InventoryItem): string | null => {
  if (isEquipment(item.category)) return bonusText(item.bonus)
  return effectRow(item)?.text ?? null
}

// 條件列用換上後的判斷（同詳情卡），任一項不夠就是紅字
export const rowRequirement = (
  item: InventoryItem,
  character: Wearer,
  inventory: Pick<InventoryVo, "equipment"> & BonusSources,
): { readonly text: string; readonly met: boolean } | null => {
  const rows = detailRequirements(item, character, inventory)
  if (rows.length === 0) return null
  return {
    text: `需要 ${rows.map((row) => `${row.label} ${row.value}`).join("、")}`,
    met: rows.every((row) => row.met),
  }
}

export const stepQuantity = (
  item: Pick<InventoryItem, "category">,
  quantity: number,
  delta: number,
) => Math.min(maxQuantity(item), Math.max(1, quantity + delta))

export const quantityControls = (item: Pick<InventoryItem, "category">, quantity: number) => {
  const max = maxQuantity(item)
  return {
    shown: max > 1,
    decrease: max > 1 && quantity > 1,
    increase: quantity < max,
    increaseTen: quantity < max,
  }
}

export const purchaseNotice = (name: string, quantity: number) =>
  `買了 ${name}${quantity > 1 ? ` ×${quantity}` : ""}，放進背包`

// reasons 為 null 表示沒連到伺服器
export const purchaseFailureText = (reasons: readonly string[] | null, category: ItemCategory) =>
  reasons?.includes("BAG_FULL")
    ? `哎呀，${categoryLabel(category)}的格子已經滿了……`
    : failureText(reasons)
