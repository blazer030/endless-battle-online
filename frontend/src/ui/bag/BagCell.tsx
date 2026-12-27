import type { InventoryItem } from "../../game/inventory"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"

export const ItemPicture = ({ item }: { item: Pick<InventoryItem, "itemId" | "category"> }) => (
  <ContentImage
    category="items"
    assetKey={item.itemId}
    alt=""
    placeholder={categoryPlaceholders[item.category]}
  />
)
