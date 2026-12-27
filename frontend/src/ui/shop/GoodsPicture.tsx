import type { InventoryItem } from "../../game/inventory"
import { SocketedItemPicture } from "../items/SocketedItemPicture"

// 還沒買的商品，孔都是空的
export const GoodsPicture = ({ item }: { item: InventoryItem }) => (
  <SocketedItemPicture
    itemId={item.itemId}
    category={item.category}
    stones={Array.from({ length: item.holes }, () => null)}
  />
)
