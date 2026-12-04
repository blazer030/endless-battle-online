import type { InventoryVo, ItemCategory } from "../../game/inventory"

// 送出一個鍛造動作：共用的等待；成功時換成回傳的背包並交回結果，失敗時跳失敗彈窗並回 null
// bagCategory：背包滿時要說是哪一類的格子
export type ForgeAction = <T>(
  send: () => Promise<T>,
  inventoryOf: (value: T) => InventoryVo,
  bagCategory: ItemCategory | null,
) => Promise<T | null>
