// 角色頁上半與面板的位置（規格 character-screen「Character screen layout」）

export type CharacterStage = {
  // 面板靜止時的上緣
  readonly panelTop: number
  // 立繪畫布的上緣
  readonly portraitTop: number
  readonly summaryHeight: number
}

const ShortestStage = 624
const SummaryTop = 58
const SummaryAbovePanel = 10

export const characterStage = (stageHeight: number): CharacterStage => {
  const taller = stageHeight - ShortestStage
  const panelTop = 268 + taller * 0.44
  return {
    panelTop,
    portraitTop: 40 + taller * 0.08,
    summaryHeight: panelTop - SummaryAbovePanel - SummaryTop,
  }
}

const LongestLargeName = 7

export const usesSmallName = (name: string) => [...name].length > LongestLargeName
