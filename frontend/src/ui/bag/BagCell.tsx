import { socketGem, type Gem } from "../../game/bag"
import { isEquipment, type InventoryItem } from "../../game/inventory"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"
import { gemImages } from "./gemImages"

// 鑲了魔石的孔排前面，依能力分色；其餘是空孔
const holesOf = (item: InventoryItem): (Gem | "empty")[] => [
  ...item.sockets.map((socket) => socketGem(socket.rolled)),
  ...Array.from({ length: Math.max(0, item.holes - item.sockets.length) }, () => "empty" as const),
]

export const ItemPicture = ({ item }: { item: Pick<InventoryItem, "itemId" | "category"> }) => (
  <ContentImage
    category="items"
    assetKey={item.itemId}
    alt=""
    placeholder={categoryPlaceholders[item.category]}
  />
)

type Props = { item: InventoryItem; showHoles?: boolean }

// 格子裡的道具：圖、精鍊「+N」、非裝備的「×N」、孔
export const CellContent = ({ item, showHoles = true }: Props) => {
  const holes = showHoles ? holesOf(item) : []
  return (
    <>
      <ItemPicture item={item} />
      {item.refineLevel > 0 && <span className="bag-cell__refine">+{item.refineLevel}</span>}
      {!isEquipment(item.category) && <span className="bag-cell__quantity">×{item.quantity}</span>}
      {holes.length > 0 && (
        <span className="bag-cell__holes">
          {holes.map((gem, index) => (
            <img key={index} src={gemImages[gem]} alt="" data-testid="hole" data-gem={gem} />
          ))}
        </span>
      )}
    </>
  )
}
