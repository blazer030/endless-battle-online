import type { WornEquipment } from "./equipmentActivity"
import { categoryLabel, refinedName } from "./inventory"

// 清單一列：名稱（精鍊寫「 +N」）與部位
export const inactiveConfirmRow = ({ slot, item }: WornEquipment) => ({
  name: refinedName(item),
  slot: categoryLabel(slot === "Supply" ? "Consumable" : slot),
})
