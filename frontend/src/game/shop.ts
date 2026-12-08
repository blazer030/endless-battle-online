import { detailRequirements, effectRow } from "./bagText"
import type { Wearer } from "./equipmentActivity"
import type { BonusSources } from "./jobBonus"
import {
  bonusText,
  canAfford,
  categoryLabel,
  failureText,
  isEquipment,
  MaxStackQuantity,
  shopCategories,
  type InventoryItem,
  type InventoryVo,
  type ItemCategory,
} from "./inventory"

// 商店頁的店資料、版位、清單列與購買卡（設計：ShopFit）

export type ShopInfo = {
  readonly level: number
  readonly name: string
  readonly keeper: string
  readonly greeting: string
  readonly openLine: string
  readonly closeLine: string
}

export const shops: readonly ShopInfo[] = [
  {
    level: 1,
    name: "轉角雜貨鋪",
    keeper: "見習商人・莉可",
    greeting: "歡迎光臨～冒險要用的小東西，這裡都有喔！",
    openLine: "請慢慢挑～",
    closeLine: "謝謝光臨，\n下次再來喔！",
  },
  {
    level: 2,
    name: "鐵砧鍛冶屋",
    keeper: "矮人鐵匠・巴爾克",
    greeting: "哼，要買就挑把結實的，別讓鐵砧丟臉。",
    openLine: "看仔細點。",
    closeLine: "用壞了再來找我。",
  },
  {
    level: 3,
    name: "月銀細工坊",
    keeper: "精靈銀匠・希爾薇",
    greeting: "每一件都是在月光下細細打磨的作品。",
    openLine: "請過目。",
    closeLine: "願月光照亮你的路。",
  },
  {
    level: 4,
    name: "冒險者補給站",
    keeper: "退役冒險者・葛雷",
    greeting: "出遠門前，背包和捕獸籠記得備齊。",
    openLine: "挑吧，別客氣。",
    closeLine: "路上小心，\n別逞強。",
  },
  {
    level: 5,
    name: "魔導具工房",
    keeper: "魔女・梅露",
    greeting: "嘿嘿，這些道具可是很危險的唷～小心拿。",
    openLine: "嘿嘿，看中哪個？",
    closeLine: "用的時候可別\n炸到自己唷～",
  },
  {
    level: 6,
    name: "星鐵商會",
    keeper: "商會千金・艾蓮娜",
    greeting: "本商會只經手一流的貨色，價錢自然也是。",
    openLine: "本商會的目錄，請。",
    closeLine: "期待您再度光臨。",
  },
  {
    level: 7,
    name: "龍鱗秘庫",
    keeper: "龍人守庫者・薩格",
    greeting: "能走到這裡的冒險者……已經不多了。",
    openLine: "……看吧。",
    closeLine: "活著回來。",
  },
]

export const shopOf = (level: number): ShopInfo =>
  shops.find((shop) => shop.level === level) ?? shops[0]

// 從市集「商店街」名牌圖釘展開；k＝舞台高／844
const PanoramaHeight = 844
export const shopRevealOrigin = (stageHeight: number) => {
  const scale = stageHeight / PanoramaHeight
  return { x: 195 + 86.5 * scale, y: 420 * scale + 19 }
}

// 櫃檯上闔著的菜單：624 高時 top 356，每高 1 下移 0.1795
const MenuTopAtBase = 356
const MenuTopPerPixel = 0.1795
const BaseStageHeight = 624
export const menuTop = (stageHeight: number) =>
  MenuTopAtBase + (stageHeight - BaseStageHeight) * MenuTopPerPixel

// 書籤照固定分類順序，只列這家店有賣的
export const bookmarkCategories = (goods: readonly InventoryItem[]): ItemCategory[] => {
  const present = new Set(goods.map((item) => item.category))
  return shopCategories.map(({ id }) => id).filter((category) => present.has(category))
}

export const goodsOf = (goods: readonly InventoryItem[], category: ItemCategory) =>
  goods.filter((item) => item.category === category)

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

export const priceTooHigh = (price: number, money: number) => !canAfford(money, price, 1)

// 裝備一次買一件、沒有數量列；可疊的 1～99
const maxQuantity = (item: Pick<InventoryItem, "category">) =>
  isEquipment(item.category) ? 1 : MaxStackQuantity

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

export const purchaseTotal = (item: Pick<InventoryItem, "price">, quantity: number) =>
  item.price * quantity

export const canPurchase = (item: Pick<InventoryItem, "price">, quantity: number, money: number) =>
  canAfford(money, item.price, quantity)

export const purchaseNotice = (name: string, quantity: number) =>
  `買了 ${name}${quantity > 1 ? ` ×${quantity}` : ""}，放進背包`

// reasons 為 null 表示沒連到伺服器
export const purchaseFailureText = (reasons: readonly string[] | null, category: ItemCategory) =>
  reasons?.includes("BAG_FULL")
    ? `哎呀，${categoryLabel(category)}的格子已經滿了……`
    : failureText(reasons)
