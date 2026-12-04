import { formatNumber } from "./format"

// 冒險頁從城門口的「出發」展開、收回也回到同一點：離舞台底 114、x 300
export const adventureRevealOrigin = (stageHeight: number) => ({ x: 300, y: stageHeight - 114 })

const LogBottom = 12
const StatusHeight = 134
const StatusGap = 8
const StagePictureBelowStatusTop = 24
const GroundAboveStagePictureBottom = 40

// 戰報高隨舞台高從 160（624）伸到 220（780）；狀態框在戰報上方 8；舞台圖畫到狀態框上緣下 24；
// 地面線在舞台圖底上 40，人物從地面線往上排，舞台變高只多出天空
export const adventureLayout = (stageHeight: number) => {
  const logHeight = Math.round(160 + ((stageHeight - 624) / 156) * 60)
  const statusTop = stageHeight - LogBottom - logHeight - StatusGap - StatusHeight
  const pictureHeight = statusTop + StagePictureBelowStatusTop
  return {
    logHeight,
    statusTop,
    stageHeight: pictureHeight,
    groundLine: pictureHeight - GroundAboveStagePictureBottom,
  }
}

// 升級時主角頭上的字
export const LevelUpText = "升級！"

// 戰鬥超過回合上限時舞台中間的墨章
export const StandOffText = "膠著"

// 喝恢復道具時主角頭上的回復量；回復 0 的那項不寫
export const potionTexts = (healthPoints: number, manaPoints: number) => [
  ...(healthPoints > 0 ? [`+${formatNumber(healthPoints)} HP`] : []),
  ...(manaPoints > 0 ? [`+${formatNumber(manaPoints)} SP`] : []),
]

// 寵物代擋時擋下的傷害
export const guardText = (blocked: number) => `擋 ${formatNumber(blocked)}`
