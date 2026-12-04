import type { ItemCategory } from "../../game/inventory"
import iconWeapon from "../../assets/bag/icon-weapon.webp"
import iconHead from "../../assets/bag/icon-head.webp"
import iconBody from "../../assets/bag/icon-body.webp"
import iconHand from "../../assets/bag/icon-hand.webp"
import iconFoot from "../../assets/bag/icon-foot.webp"
import iconAccessory from "../../assets/bag/icon-accessory.webp"
import iconConsumable from "../../assets/bag/icon-consumable.webp"
import iconMaterial from "../../assets/bag/icon-material.webp"
import iconStone from "../../assets/bag/icon-stone.webp"
import iconRefineStone from "../../assets/bag/icon-refine-stone.webp"
import iconMedal from "../../assets/bag/icon-medal.webp"
import iconKey from "../../assets/bag/icon-key.webp"

// 分類圖示（書籤、分類列共用）
export const categoryIcons: Record<ItemCategory, string> = {
  Weapon: iconWeapon,
  Head: iconHead,
  Body: iconBody,
  Hand: iconHand,
  Foot: iconFoot,
  Accessory: iconAccessory,
  Consumable: iconConsumable,
  Stone: iconStone,
  RefineStone: iconRefineStone,
  Material: iconMaterial,
  Medal: iconMedal,
  Key: iconKey,
}
