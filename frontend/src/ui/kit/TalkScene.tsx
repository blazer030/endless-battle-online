import type { CSSProperties, ReactNode } from "react"
import { TalkScrimMilliseconds } from "../../motion/timings"
import { useBehindTalk } from "./behindTalk"
import "./kit.css"

// 前層（TalkLayer）後面的一整塊畫面：前層開著時失焦、稍微放大
export const TalkScene = ({ children }: { children: ReactNode }) => (
  <div
    className="kit-scene absolute inset-0 isolate"
    style={{ "--focus": `${TalkScrimMilliseconds}ms` } as CSSProperties}
    {...useBehindTalk()}
  >
    {children}
  </div>
)
