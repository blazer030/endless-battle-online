// 熟練度的呈現（規格 character-screen）：等級寫 Lv N，條只表示這一級的進度（無條件捨去到整數百分比）；
// 練滿（沒有下一級）寫 Lv Max、右邊不寫字、整條滿
import { formatNumber } from "./format"

export type ProficiencyGauge = {
  readonly level: string
  readonly progress: string
  readonly ratio: number
  readonly max: boolean
}

export type ProficiencyProgress = {
  readonly proficiencyLevel: number
  readonly proficiencyInLevel: number
  readonly proficiencyForNextLevel: number | null
}

export const MaxLevelText = "Lv Max"

// 熟練度最高等級
export const MaxProficiencyLevel = 5

// 角色自己的熟練度等級：5 級寫 Lv Max；條件要求的等級一律寫數字，不經過這裡
export const proficiencyLevelText = (level: number) =>
  level >= MaxProficiencyLevel ? MaxLevelText : `Lv ${level}`

// 升級帶來的熟練度等級變化：`Lv 1 → Lv 2`，練滿寫 `Lv 4 → Max`
export const proficiencyStepText = (before: number, after: number) =>
  `Lv ${before} → ${after >= MaxProficiencyLevel ? "Max" : `Lv ${after}`}`

export const proficiencyGauge = ({
  proficiencyLevel,
  proficiencyInLevel,
  proficiencyForNextLevel,
}: ProficiencyProgress): ProficiencyGauge => {
  if (proficiencyForNextLevel === null) {
    return { level: MaxLevelText, progress: "", ratio: 1, max: true }
  }
  const percent =
    proficiencyForNextLevel <= 0
      ? 0
      : Math.min(100, Math.max(0, Math.floor((proficiencyInLevel / proficiencyForNextLevel) * 100)))
  return {
    level: `Lv ${proficiencyLevel}`,
    progress: `${formatNumber(proficiencyInLevel)} / ${formatNumber(proficiencyForNextLevel)}`,
    ratio: percent / 100,
    max: false,
  }
}
