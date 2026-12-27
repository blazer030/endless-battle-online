import type { ObtainedItem } from "../../game/inventory"
import { SocketedItemPicture } from "../items/SocketedItemPicture"
import { CardRow, CardRows } from "./CardRow"

// 開箱拿到的東西
export const ObtainedCard = ({ obtained }: { obtained: readonly ObtainedItem[] }) => (
  <CardRows label="拿到的道具">
    {obtained.map(({ itemId, name, category, quantity }, index) => (
      <CardRow
        key={index}
        picture={<SocketedItemPicture itemId={itemId} category={category} />}
        name={name}
      >
        ×{quantity}
      </CardRow>
    ))}
  </CardRows>
)
