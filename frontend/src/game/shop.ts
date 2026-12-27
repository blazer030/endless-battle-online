import {
  canAfford,
  isEquipment,
  MaxStackQuantity,
  shopCategories,
  type InventoryItem,
  type ItemCategory,
} from "./inventory"
import { facilitySignCenter } from "./town"

// 七家店的資料與購買的規則

export type ShopInfo = {
  readonly level: number
  readonly name: string
  readonly keeper: string
  readonly greeting: string
}

export const shops: readonly ShopInfo[] = [
  {
    level: 1,
    name: "轉角雜貨鋪",
    keeper: "見習商人・莉可",
    greeting: "歡迎光臨～冒險要用的小東西，這裡都有喔！",
  },
  {
    level: 2,
    name: "鐵砧鍛冶屋",
    keeper: "矮人鐵匠・巴爾克",
    greeting: "哼，要買就挑把結實的，別讓鐵砧丟臉。",
  },
  {
    level: 3,
    name: "月銀細工坊",
    keeper: "精靈銀匠・希爾薇",
    greeting: "每一件都是在月光下細細打磨的作品。",
  },
  {
    level: 4,
    name: "冒險者補給站",
    keeper: "退役冒險者・葛雷",
    greeting: "出遠門前，背包和捕獸籠記得備齊。",
  },
  {
    level: 5,
    name: "魔導具工房",
    keeper: "魔女・梅露",
    greeting: "嘿嘿，這些道具可是很危險的唷～小心拿。",
  },
  {
    level: 6,
    name: "星鐵商會",
    keeper: "商會千金・艾蓮娜",
    greeting: "本商會只經手一流的貨色，價錢自然也是。",
  },
  {
    level: 7,
    name: "龍鱗秘庫",
    keeper: "龍人守庫者・薩格",
    greeting: "能走到這裡的冒險者……已經不多了。",
  },
]

export const shopOf = (level: number): ShopInfo =>
  shops.find((shop) => shop.level === level) ?? shops[0]

// 從市集「商店街」名牌中心展開
export const shopRevealOrigin = (stageHeight: number) => facilitySignCenter("shop", stageHeight)

// 書籤照固定分類順序，只列這家店有賣的
export const bookmarkCategories = (goods: readonly InventoryItem[]): ItemCategory[] => {
  const present = new Set(goods.map((item) => item.category))
  return shopCategories.map(({ id }) => id).filter((category) => present.has(category))
}

export const goodsOf = (goods: readonly InventoryItem[], category: ItemCategory) =>
  goods.filter((item) => item.category === category)

export const priceTooHigh = (price: number, money: number) => !canAfford(money, price, 1)

// 裝備一次買一件、沒有數量列；可疊的 1～99
export const maxQuantity = (item: Pick<InventoryItem, "category">) =>
  isEquipment(item.category) ? 1 : MaxStackQuantity

export const purchaseTotal = (item: Pick<InventoryItem, "price">, quantity: number) =>
  item.price * quantity

export const canPurchase = (item: Pick<InventoryItem, "price">, quantity: number, money: number) =>
  canAfford(money, item.price, quantity)
