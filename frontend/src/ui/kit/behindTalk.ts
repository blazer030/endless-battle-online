import { createContext, useContext } from "react"

// 前層開著時，它後面的面板要失焦；由 TalkLayer 給，頁面不用逐個傳
export const BehindTalkContext = createContext(false)

// 放在 kit-panel 上：後面的面板失焦的樣子在 kit.css
export const useBehindTalk = () => ({
  "data-behind-talk": useContext(BehindTalkContext) ? "" : undefined,
})
