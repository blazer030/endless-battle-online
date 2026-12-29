import type { MissionPicture as Picture } from "../../game/missionTalk"
import { ContentImage } from "../ContentImage"
import { SocketedItemPicture } from "../items/SocketedItemPicture"

// 放進圖示框的圖：怪物、道具、寵物或技能；一個目標都沒有的委託是空框
export const MissionPicture = ({ picture }: { picture: Picture | null }) => {
  if (picture === null) return null
  return picture.kind === "items" ? (
    <SocketedItemPicture itemId={picture.id} category={picture.category} />
  ) : (
    <ContentImage category={picture.kind} assetKey={picture.id} alt="" />
  )
}
