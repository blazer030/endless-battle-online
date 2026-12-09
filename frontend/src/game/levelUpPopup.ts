// 升級彈窗（規格 level-up-popup）：冒險、背包、任務共用；一份回報一個彈窗
import type { LevelUpReport } from "./battleEvents"
import { formatNumber } from "./format"
import { proficiencyStepText } from "./proficiency"
import { baseStatLabels } from "./stats"

// 成長 0 也列（格子位置固定），標成淡色
export type LevelUpCell = {
  readonly label: string
  readonly value: string
  readonly faded: boolean
}

// 熟練度段：跨級才有 level；這次練滿且職業有奧義才有 masterySkillName
export type LevelUpProficiencySection = {
  readonly title: string
  readonly gained: string
  readonly level: string | null
  readonly masterySkillName: string | null
}

export type LevelUpPopupData = {
  readonly level: { readonly from: number; readonly to: number }
  // 兩欄三列：力量｜智力、敏捷｜精神、HP 上限｜SP 上限
  readonly cells: readonly LevelUpCell[]
  // 這次加 0 時沒有
  readonly proficiency: LevelUpProficiencySection | null
}

const cell = (label: string, value: number): LevelUpCell => ({
  label,
  value: `+${formatNumber(value)}`,
  faded: value === 0,
})

export const levelUpPopup = (report: LevelUpReport): LevelUpPopupData => ({
  level: { from: report.levelBefore, to: report.levelAfter },
  cells: [
    ...baseStatLabels.map(({ key, label }) => cell(label, report.growth[key])),
    cell("HP 上限", report.maxHealthPointsGrowth),
    cell("SP 上限", report.maxManaPointsGrowth),
  ],
  proficiency:
    report.proficiency > 0
      ? {
          title: `${report.jobName}熟練度`,
          gained: `+${formatNumber(report.proficiency)}`,
          level:
            report.proficiencyLevelAfter > report.proficiencyLevelBefore
              ? proficiencyStepText(report.proficiencyLevelBefore, report.proficiencyLevelAfter)
              : null,
          masterySkillName: report.masterySkillName,
        }
      : null,
})
