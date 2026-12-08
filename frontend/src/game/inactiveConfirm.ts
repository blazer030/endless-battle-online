import type { WornEquipment } from "./equipmentActivity"
import { categoryLabel } from "./inventory"

// 會讓裝備新變成失效的動作先問（規格 action-feedback）：卸下、裝備、轉職共用一張彈窗
export type InactiveConfirmAction =
  | { readonly kind: "unequip" }
  | { readonly kind: "equip" }
  | { readonly kind: "changeJob"; readonly jobName: string }

export const inactiveConfirmText = (action: InactiveConfirmAction) => {
  switch (action.kind) {
    case "unequip":
      return { question: ["卸下後以下裝備會失效", "還要卸下嗎？"], button: "卸下" } as const
    case "equip":
      return { question: ["換上後以下裝備會失效", "還要裝備嗎？"], button: "裝備" } as const
    case "changeJob":
      return {
        question: ["轉職後以下裝備會失效", `還要轉職成${action.jobName}嗎？`],
        button: "轉職",
      } as const
  }
}

// 清單一列：名稱（精鍊寫「 +N」）與部位
export const inactiveConfirmRow = ({ slot, item }: WornEquipment) => ({
  name: item.refineLevel > 0 ? `${item.name} +${item.refineLevel}` : item.name,
  slot: categoryLabel(slot === "Supply" ? "Consumable" : slot),
})
