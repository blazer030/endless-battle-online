import type { CSSProperties } from "react"
import { TalkScrimMilliseconds } from "../../motion/timings"
import "./kit.css"

type Props = {
  picture: string
  // 前層（TalkLayer）開著沒有：開著時失焦，不管有沒有壓暗
  talking: boolean
  // 圖怎麼擺：背景的大小與位置
  placement?: string
  // 疊在另一張上面、切換時淡入淡出的那張：現在看不看得到、淡多久（毫秒）
  shown?: boolean
  fade?: number
}

// 對話頁最底層的背景圖；放在頁面的第一個，外層要裁掉超出去的部分
export const SceneBackground = ({
  picture,
  talking,
  placement = "bg-cover bg-center",
  shown = true,
  fade = 0,
}: Props) => (
  <div
    className={`kit-scene absolute inset-0 ${placement} ${shown ? "" : "opacity-0"}`}
    style={
      {
        backgroundImage: `url(${picture})`,
        "--picture-fade": `${fade}ms`,
        "--focus": `${TalkScrimMilliseconds}ms`,
      } as CSSProperties
    }
    data-behind-talk={talking ? "" : undefined}
  />
)
