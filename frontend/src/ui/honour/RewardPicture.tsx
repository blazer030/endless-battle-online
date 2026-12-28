import type { HonourExchange } from "../../game/honour"
import { SocketedItemPicture } from "../items/SocketedItemPicture"
import { serif } from "../kit/classes"

// 放進圖示框的獎品圖；傭兵是名稱的第一個字（等級）
export const RewardPicture = ({ item, rewardId, rewardName }: HonourExchange) =>
  item === null ? (
    <span
      className={`absolute inset-0 flex items-center justify-center ${serif} text-[26px] leading-none font-bold text-secondary-900`}
    >
      {[...rewardName][0]}
    </span>
  ) : (
    <SocketedItemPicture itemId={rewardId} category={item.category} />
  )
