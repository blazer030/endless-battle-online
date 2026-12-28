import { formatNumber } from "./format"

// 冒險頁從城門口的「出發」展開、收回也回到同一點：離舞台底 114、x 300
export const adventureRevealOrigin = (stageHeight: number) => ({ x: 300, y: stageHeight - 114 })

// 舞台圖往面板後面多畫一點，圓角露出來的地方才不是空的
const PictureBehindPanel = 24
const GroundAbovePanel = 16

// 面板高隨舞台高從 306（624）伸到 366（780），只有戰報長高；地面線在面板上緣上 16，
// 人物從地面線往上排，舞台變高只多出天空
export const adventureLayout = (stageHeight: number) => {
  const panelTop = Math.round(stageHeight - 314 - ((stageHeight - 624) / 156) * 60)
  return {
    panelTop,
    stageHeight: panelTop + PictureBehindPanel,
    groundLine: panelTop - GroundAbovePanel,
  }
}

// 升級時主角頭上的字
export const LevelUpText = "升級！"

// 戰鬥超過回合上限時舞台中間的墨章
export const StandOffText = "膠著"

// 寵物出手被暈掉時寵物位置的牌子
export const StunnedText = "暈眩"

// 喝恢復道具時主角頭上的回復量；回復 0 的那項不寫
export const potionTexts = (healthPoints: number, manaPoints: number) => [
  ...(healthPoints > 0 ? [`+${formatNumber(healthPoints)} HP`] : []),
  ...(manaPoints > 0 ? [`+${formatNumber(manaPoints)} SP`] : []),
]
