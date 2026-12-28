import { createContext, useContext, useEffect, useRef } from "react"
import { createBackSteps, type BackStep } from "../../game/backSteps"

// 整個遊戲只有一個返回鍵
export const backSteps = createBackSteps()

// 一直掛著、用樣式收起來的地方給 true：裡面的層都看不到，不算數
export const PutAwayContext = createContext(false)

// 顯示著的一層登記自己怎麼退；null 是現在不算一層，之後再登記就算剛出現
export const useBackStep = (step: BackStep | null) => {
  const latest = useRef(step)
  useEffect(() => {
    latest.current = step
  })
  const isPutAway = useContext(PutAwayContext)
  const isShown = step !== null && !isPutAway
  useEffect(
    () => (isShown ? backSteps.register(() => latest.current ?? "blocked") : undefined),
    [isShown],
  )
}

// 動畫進行中整個不能退
export const useBackHold = (holding: boolean) => {
  useEffect(() => (holding ? backSteps.hold() : undefined), [holding])
}
