import type { WornEquipment } from "../../game/equipmentActivity"
import { inactiveConfirmRow } from "../../game/inactiveConfirm"
import { BagItemPicture } from "./BagItemPicture"
import { CardRow, CardRows } from "./CardRow"

// 動作之後會失效的裝備
export const InactiveEquipmentCard = ({ equipment }: { equipment: readonly WornEquipment[] }) => (
  <CardRows label="會失效的裝備">
    {equipment.map((worn) => {
      const { name, slot } = inactiveConfirmRow(worn)
      return (
        <CardRow key={worn.slot} picture={<BagItemPicture item={worn.item} />} unmet name={name}>
          {slot}
        </CardRow>
      )
    })}
  </CardRows>
)
