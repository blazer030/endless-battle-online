import { createContext, useContext, useEffect, useRef } from "react"
import { createBackSteps, type BackKind, type BackStep } from "../../game/backSteps"

// 整個遊戲只有一個返回鍵
export const backSteps = createBackSteps()

// true 是裡面的層都看不到，不算數；用 PutAway 給值
export const PutAwayContext = createContext(false)

// 顯示著的一層（或頁面的返回鍵）登記自己怎麼退；null 是現在不算一層，之後再登記就算剛出現
export const useBackStep = (step: BackStep | null, kind: BackKind = "layer") => {
  const latest = useRef(step)
  useEffect(() => {
    latest.current = step
  })
  const isPutAway = useContext(PutAwayContext)
  const isShown = step !== null && !isPutAway
  useEffect(
    () => (isShown ? backSteps.register(() => latest.current ?? "blocked", kind) : undefined),
    [isShown, kind],
  )
}

// 動畫進行中整個不能退
export const useBackHold = (holding: boolean) => {
  useEffect(() => (holding ? backSteps.hold() : undefined), [holding])
}
