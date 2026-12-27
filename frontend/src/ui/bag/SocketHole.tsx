import socketEmpty from "../../assets/bag/socket-empty.webp"
import { ContentImage } from "../ContentImage"
import { categoryPlaceholders } from "../itemPlaceholders"
import "./SocketHole.css"

type Props = {
  // 孔裡那顆魔石的道具；null 是空孔
  stoneId: string | null
  className?: string
}

// 裝備上的一個孔：空孔圖，有魔石時疊上那顆魔石的道具圖。大小由外層決定
export const SocketHole = ({ stoneId, className = "" }: Props) => (
  <span
    className={`socket-hole ${className}`}
    data-testid="hole"
    data-stone={stoneId ?? undefined}
    aria-hidden="true"
  >
    <img className="socket-hole__empty" src={socketEmpty} alt="" />
    {stoneId !== null && (
      <ContentImage
        className="socket-hole__stone"
        category="items"
        assetKey={stoneId}
        alt=""
        placeholder={categoryPlaceholders.Stone}
      />
    )}
  </span>
)
