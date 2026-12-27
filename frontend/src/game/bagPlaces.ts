import type { EquipmentSlot } from "./inventory"

// 背包畫面的四個地方（規格 bag-screen「Entrance and places」）
export type BagPlace =
  | { readonly kind: "entrance" | "equipment" | "bag" }
  // 某個部位的換裝清單
  | { readonly kind: "pickList"; readonly slot: EquipmentSlot }

export const bagBackLabel = ({ kind }: BagPlace) => {
  switch (kind) {
    case "entrance":
      return "城鎮"
    case "pickList":
      return "裝備"
    default:
      return "返回"
  }
}

// 按返回鍵到哪裡；null 是離開背包回城鎮
export const placeBehind = ({ kind }: BagPlace): BagPlace | null => {
  switch (kind) {
    case "entrance":
      return null
    case "pickList":
      return { kind: "equipment" }
    default:
      return { kind: "entrance" }
  }
}
