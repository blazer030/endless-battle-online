// 角色頁上半與能力分頁的純資料，畫面只負責排版
import type { BaseStats, CharacterVo, DerivedStats } from "./character"
import type { CreationOptionsVo } from "./creationOptions"
import { formatNumber } from "./format"
import type { JobChoiceVo } from "./skillOverview"
import { proficiencyGauge } from "./proficiency"
import { baseStatLabels } from "./stats"

export type SummaryBar = { readonly text: string; readonly ratio: number }

export type CharacterSummary = {
  readonly name: string
  readonly jobName: string
  readonly level: string
  // 性別與出生地
  readonly origin: string
  // 現職的熟練度；職業清單裡沒有現職時不寫字、條是空的
  readonly proficiency: SummaryBar & { readonly level: string }
  readonly healthPoints: SummaryBar
  readonly manaPoints: SummaryBar
  readonly experience: SummaryBar
}

// 還沒讀到的字與數字
const Unknown = "—"
const unknownBar: SummaryBar = { text: Unknown, ratio: 0 }

export const loadingSummary: CharacterSummary = {
  name: Unknown,
  jobName: Unknown,
  level: `Lv ${Unknown}`,
  origin: Unknown,
  proficiency: { ...unknownBar, level: Unknown },
  healthPoints: unknownBar,
  manaPoints: unknownBar,
  experience: unknownBar,
}

const ratioOf = (value: number, maximum: number) =>
  maximum <= 0 ? 0 : Math.min(1, Math.max(0, value / maximum))

const nameOf = (options: readonly { id: number; name: string }[], id: number) =>
  options.find((option) => option.id === id)?.name ?? ""

const bar = (value: number, maximum: number): SummaryBar => ({
  text: `${formatNumber(value)} / ${formatNumber(maximum)}`,
  ratio: ratioOf(value, maximum),
})

const proficiencyOf = (job: JobChoiceVo | undefined): CharacterSummary["proficiency"] => {
  if (job === undefined) return { level: "", text: "", ratio: 0 }
  const { level, progress, ratio } = proficiencyGauge(job)
  return { level, text: progress, ratio }
}

export const characterSummary = (
  character: CharacterVo,
  options: CreationOptionsVo,
  jobs: readonly JobChoiceVo[],
): CharacterSummary => {
  // 無條件捨去，條跟文字一致
  const experiencePercentage = Math.floor(
    ratioOf(character.experience, character.nextLevelExperience) * 100,
  )
  return {
    name: character.name,
    jobName: character.jobName,
    level: `Lv ${formatNumber(character.level)}`,
    origin: [nameOf(options.sexes, character.sex), nameOf(options.births, character.birth)]
      .filter((name) => name !== "")
      .join("・"),
    proficiency: proficiencyOf(jobs.find((job) => job.id === character.jobId)),
    healthPoints: bar(character.healthPoints, character.stats.maxHealthPoints),
    manaPoints: bar(character.manaPoints, character.stats.maxManaPoints),
    experience: { text: `${experiencePercentage}%`, ratio: experiencePercentage / 100 },
  }
}

export type AbilityRow = {
  readonly label: string
  readonly value: string
}

// 還沒讀到角色時每個數字寫「—」
const statText = (character: CharacterVo | null, key: keyof BaseStats | keyof DerivedStats) =>
  character === null ? Unknown : formatNumber(character.stats[key])

// 四項能力的有效值（含裝備），不另外寫加成
export const abilityRows = (character: CharacterVo | null): AbilityRow[] =>
  baseStatLabels.map(({ key, label }) => ({ label, value: statText(character, key) }))

export type CombatTableRow = {
  readonly label: string
  readonly physical: string
  readonly magic: string
}

const combatTable: { label: string; physical: keyof DerivedStats; magic: keyof DerivedStats }[] = [
  { label: "傷害", physical: "physicalDamage", magic: "magicDamage" },
  { label: "護甲", physical: "physicalArmor", magic: "magicArmor" },
  { label: "暴擊", physical: "physicalCritical", magic: "magicCritical" },
  { label: "暴擊抵抗", physical: "physicalCriticalResistance", magic: "magicCriticalResistance" },
]

// 物理｜魔法對照表：傷害是上限，其他是值，不換成百分比
export const combatTableRows = (character: CharacterVo | null): CombatTableRow[] =>
  combatTable.map(({ label, physical, magic }) => ({
    label,
    physical: statText(character, physical),
    magic: statText(character, magic),
  }))

// 兩欄格逐列排：左欄命中、迴避，右欄魔法抵抗、異常狀態抵抗
const combatSingles: { key: keyof DerivedStats; label: string }[] = [
  { key: "hit", label: "命中" },
  { key: "magicResistance", label: "魔法抵抗" },
  { key: "evasion", label: "迴避" },
  { key: "statusResistance", label: "異常狀態抵抗" },
]

export const combatSingleRows = (character: CharacterVo | null): AbilityRow[] =>
  combatSingles.map(({ key, label }) => ({ label, value: statText(character, key) }))

// 立繪雙腳中心離人物框中線多遠（人物框＝板子上裁到人物邊緣的立繪，以人物高為 1，正＝偏右；
// 量圖得到，換立繪要重量）；[男, 女]，沒量過的是 0。R2 整張畫布的中線不是人物框中線，套用時要先排人物框（ui/PortraitFigure）
const feetOffsets: Record<string, readonly [number, number]> = {
  "job-6": [0, 0.01],
  "job-7": [0.035, 0.046],
  "job-8": [-0.02, 0.008],
  "job-9": [0.04, -0.008],
  "job-10": [0.122, 0.091],
  "job-11": [0.004, 0.087],
  "job-12": [0.039, 0.025],
  "job-13": [0.055, 0.056],
  "job-14": [0.015, 0.051],
  "job-15": [0.021, 0.034],
  "job-16": [0.003, -0.032],
  "job-17": [-0.079, -0.07],
  "job-18": [0.107, -0.033],
  "job-19": [0.078, 0.023],
}

export const portraitOffset = (jobId: string, sex: number) =>
  feetOffsets[jobId]?.[sex === 2 ? 1 : 0] ?? 0

// 從城門口「角色」紙籤展開：城門口那段不跟高度縮放，圓心固定
export const characterRevealOrigin = () => ({ x: 311, y: 193 })
