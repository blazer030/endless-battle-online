import type { ItemCategory } from "../../game/inventory"
import { SocketHole } from "../bag/SocketHole"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"

type Props = {
  itemId: string
  category: ItemCategory
  // 裝備圖上的孔：每個孔的魔石，空孔是 null
  stones?: readonly (string | null)[]
}

// 放進圖示框的道具圖
export const SocketedItemPicture = ({ itemId, category, stones = [] }: Props) => (
  <>
    <ContentImage
      category="items"
      assetKey={itemId}
      alt=""
      placeholder={categoryPlaceholders[category]}
    />
    {stones.length > 0 && (
      <span className="absolute inset-x-0 bottom-[2px] flex justify-center gap-px">
        {stones.map((stoneId, index) => (
          <span key={index} className="size-[11px] flex-none">
            <SocketHole stoneId={stoneId} />
          </span>
        ))}
      </span>
    )}
  </>
)
