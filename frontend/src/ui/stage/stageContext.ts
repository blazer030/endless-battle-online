import { createContext, useContext } from "react"
import { StageMaximumHeight } from "./fitStage"

export type StageMetrics = {
  // 舞台本身（縮放前）的高度
  height: number
  // 舞台 px → 視窗 px 的倍率
  scale: number
}

export const StageContext = createContext<StageMetrics>({ height: StageMaximumHeight, scale: 1 })

export const useStage = () => useContext(StageContext)

// 舞台外兩側的內容放在哪裡；放不下時是 null
export const BesideStageContext = createContext<HTMLElement | null>(null)
