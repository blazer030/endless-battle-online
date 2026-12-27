import { holeStones } from "../../game/forgeRules"
import type { InventoryItem } from "../../game/inventory"
import { SocketedItemPicture } from "../items/SocketedItemPicture"

// 背包各處放進圖示框的道具圖，裝備連同它的孔
export const BagItemPicture = ({ item }: { item: InventoryItem }) => (
  <SocketedItemPicture itemId={item.itemId} category={item.category} stones={holeStones(item)} />
)
