import { useCallback, useEffect, useRef, useState } from "react"
import { Popup } from "./Popup"
import "./FailurePopup.css"
import "./LoadFailurePopup.css"

type Props = {
  // 整頁讀取失敗回城鎮；畫面裡再打開的頁或單子讀取失敗就關閉、回到打開它的地方
  leave: "town" | "close"
  onRetry: () => void
  onLeave: () => void
}

const leaveLabels = { town: "回城鎮", close: "關閉" } as const

// 全遊戲共用的讀取失敗彈窗：紅蠟封＋「讀取失敗」，左離開、右再試一次；點遮罩不關
export const LoadFailurePopup = ({ leave, onRetry, onLeave }: Props) => {
  // 第一次選的鈕；淡出途中再按的不算
  const chosen = useRef<"retry" | "leave" | null>(null)
  const latest = useRef({ onRetry, onLeave })
  // 重試後換一個新的彈窗：重試當下又失敗時，呼叫端不會先卸下彈窗，要回到可以再按的樣子
  // 離開時不換：畫面收回的期間彈窗停在關閉中
  const [shown, setShown] = useState(0)
  useEffect(() => {
    latest.current = { onRetry, onLeave }
  })
  // 淡出完才交給呼叫端；用穩定的函式，淡出途中重繪不會重新計時
  const closed = useCallback(() => {
    if (chosen.current === "leave") {
      latest.current.onLeave()
      return
    }
    chosen.current = null
    latest.current.onRetry()
    setShown((count) => count + 1)
  }, [])
  return (
    <Popup
      key={shown}
      label="讀取失敗"
      role="alertdialog"
      className="failure-popup load-failure-popup"
      closesOnScrim={false}
      onClose={closed}
      actions={(close) => (
        <div className="load-failure-popup__buttons">
          <button
            type="button"
            className="popup__button"
            onClick={() => {
              if (chosen.current !== null) return
              chosen.current = "leave"
              close()
            }}
          >
            {leaveLabels[leave]}
          </button>
          <button
            type="button"
            className="popup__button"
            onClick={() => {
              if (chosen.current !== null) return
              chosen.current = "retry"
              close()
            }}
          >
            再試一次
          </button>
        </div>
      )}
    >
      <span className="failure-popup__mark" aria-hidden="true">
        ！
      </span>
      <p className="failure-popup__text">讀取失敗</p>
    </Popup>
  )
}
