import type { KeyboardEvent } from "react"

// Safari 選字時按 Enter，keydown 排在選字結束之後、isComposing 已經是 false，只剩這個代碼認得出來
const ComposingKeyCode = 229

// 輸入框裡按 Enter 送出；輸入法選字的 Enter 不算
export const isConfirmKey = ({ key, nativeEvent }: KeyboardEvent) =>
  key === "Enter" && !nativeEvent.isComposing && nativeEvent.keyCode !== ComposingKeyCode
