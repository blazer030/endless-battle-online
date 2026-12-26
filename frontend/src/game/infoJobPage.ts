// 資訊頁職業分頁要顯示的文字：全部從 API 的數字組出來
import type { BaseStats } from "./character"
import { formatNumber } from "./format"
import type { InfoJobVo, InfoSkill, NormalAttack } from "./infoJobs"
import type { CombatWeightKey } from "./inventory"
import type { GrowthRange } from "./jobBook"
import { jobBonusCells, jobBonusLabels, jobBonusText, type JobBonusTarget } from "./jobBonus"
import { chipStatsOf } from "./jobPages"
import { skillInformation, type InformationSegment } from "./skillInformation"
import { baseStatLabels, statLabel } from "./stats"

export type InfoRow = { readonly label: string; readonly text: string; readonly note?: string }

const TierDigits = "一二三四五六七八九"

export const tierName = (tier: number) => `${TierDigits[tier - 1] ?? tier}階`

export type JobTier = {
  readonly tier: number
  readonly name: string
  readonly jobs: readonly InfoJobVo[]
}

export const jobsByTier = (jobs: readonly InfoJobVo[]): JobTier[] =>
  [...new Set(jobs.map((job) => job.tier))]
    .sort((left, right) => left - right)
    .map((tier) => ({
      tier,
      name: tierName(tier),
      jobs: jobs.filter((job) => job.tier === tier),
    }))

// 沒有條件的職業為 null
export const conditionText = (job: InfoJobVo): string | null =>
  [
    ...job.proficiencyRequirements.map(({ name, level }) => `${name}熟練度 Lv ${level}`),
    ...job.statRequirements.map(
      ({ stat, minimum }) => `${statLabel(stat)} ${formatNumber(minimum)}`,
    ),
  ].join("、") || null

export type InfoGrowthCell = {
  readonly label: string
  readonly text: string
  readonly main: boolean
}

const rangeText = ({ minimum, maximum }: GrowthRange) =>
  minimum === maximum ? `${minimum}` : `${minimum}～${maximum}`

export const infoGrowthCells = (job: InfoJobVo, jobs: readonly InfoJobVo[]): InfoGrowthCell[] => {
  const main = chipStatsOf(job, jobs)
  return [
    ...baseStatLabels.map(({ key, label }) => ({
      label,
      text: rangeText(job.growth[key]),
      main: main.includes(key),
    })),
    { label: "HP", text: rangeText(job.maxHealthPointsGrowth), main: false },
    { label: "SP", text: rangeText(job.maxManaPointsGrowth), main: false },
  ]
}

const normalAttackTexts: Record<NormalAttack, string> = {
  Physical: "物理",
  Magic: "魔法",
  Both: "物理＋魔法",
}

export const jobBasics = (job: InfoJobVo, jobs: readonly InfoJobVo[]): InfoRow[] => [
  { label: "轉職條件", text: conditionText(job) ?? "創角時可選" },
  { label: "主要能力", text: chipStatsOf(job, jobs).map(statLabel).join("、") },
  { label: "普通攻擊", text: normalAttackTexts[job.damage.normalAttack] },
  {
    label: "職業補正",
    text: jobBonusCells(job.bonuses)
      .map(({ label, text }) => `${label} ${text}`)
      .join("、"),
  },
  ...(job.startingHealthPoints === null || job.startingManaPoints === null
    ? []
    : [
        {
          label: "起始 HP／SP",
          text: `${formatNumber(job.startingHealthPoints)}／${formatNumber(job.startingManaPoints)}`,
        },
      ]),
]

export type JobLinks = { readonly title: string; readonly jobs: readonly InfoJobVo[] }

// 可轉職：條件裡有這個職業的，要的職業少的排前面；轉職自：照條件的順序。沒有的那一組不列
export const jobLinks = (job: InfoJobVo, jobs: readonly InfoJobVo[]): JobLinks[] =>
  [
    {
      title: "可轉職",
      jobs: jobs
        .filter((candidate) =>
          candidate.proficiencyRequirements.some(({ jobId }) => jobId === job.id),
        )
        .sort(
          (left, right) =>
            left.proficiencyRequirements.length - right.proficiencyRequirements.length,
        ),
    },
    {
      title: "轉職自",
      jobs: job.proficiencyRequirements.flatMap(
        ({ jobId }) => jobs.find(({ id }) => id === jobId) ?? [],
      ),
    },
  ].filter((links) => links.jobs.length > 0)

// 沒有權重時是空字串
const weightsText = (weights: BaseStats) =>
  baseStatLabels
    .filter(({ key }) => weights[key] !== 0)
    .map(({ key, label }) => `${label} × ${weights[key]}`)
    .join("＋")

const armorTargets: Partial<Record<CombatWeightKey, JobBonusTarget>> = {
  physicalArmor: "PhysicalArmor",
  magicArmor: "MagicArmor",
}
const combatTargets: Partial<Record<CombatWeightKey, JobBonusTarget>> = {
  hit: "Hit",
  evasion: "Evasion",
  physicalCritical: "PhysicalCritical",
  magicCritical: "MagicCritical",
  physicalCriticalResistance: "PhysicalCriticalResistance",
  magicCriticalResistance: "MagicCriticalResistance",
  magicResistance: "MagicResistance",
  statusResistance: "StatusResistance",
}

const combatRows = (
  job: InfoJobVo,
  targets: Partial<Record<CombatWeightKey, JobBonusTarget>>,
): InfoRow[] =>
  (Object.entries(targets) as [CombatWeightKey, JobBonusTarget][])
    .map(([key, target]) => ({
      label: jobBonusLabels[target],
      text: weightsText(job.combatWeights[key]),
    }))
    .filter(({ text }) => text !== "")

// 能力計算的兩欄：傷害與護甲、其他戰鬥值
export const computationRows = (job: InfoJobVo): [InfoRow[], InfoRow[]] => {
  const { physicalWeights, magicWeights, stability } = job.damage
  const { physical, magic } = job.criticalDamage
  return [
    [
      ...[
        { name: "物理", weights: physicalWeights },
        { name: "魔法", weights: magicWeights },
      ]
        .map(({ name, weights }) => ({
          label: `${name}傷害上限`,
          text: weightsText(weights),
          note: `裝備${name}攻擊每 1 點 +1%`,
        }))
        .filter(({ text }) => text !== ""),
      { label: "傷害下限", text: `上限的 ${stability}%` },
      { label: "暴擊傷害", text: `物理 ${physical}%、魔法 ${magic}%` },
      ...combatRows(job, armorTargets),
    ],
    combatRows(job, combatTargets),
  ]
}

export type InfoProficiencyCell = {
  readonly level: string
  readonly bonuses: string
  readonly total: string
}

export const proficiencyCells = (job: InfoJobVo): InfoProficiencyCell[] =>
  job.proficiencyLevelCosts.map((_, index) => ({
    level: `Lv ${index + 1}`,
    bonuses: job.proficiencyLevelBonuses
      .filter(({ level }) => level === index + 1)
      .map((bonus) => `${jobBonusLabels[bonus.target]} ${jobBonusText(bonus)}`)
      .join("、"),
    total: `累計 ${formatNumber(
      job.proficiencyLevelCosts.slice(0, index + 1).reduce((total, cost) => total + cost, 0),
    )}`,
  }))

export type InfoSkillAtLevel = {
  readonly tag: string
  readonly facts: readonly InfoRow[]
  readonly effects: readonly string[]
}

const textOf = (segments: readonly InformationSegment[]) =>
  segments.map(({ text }) => text).join("")

const skillTag = ({ mastery, slotType, levels }: InfoSkill) => {
  if (mastery) return "奧義"
  if (slotType === "Passive") return "被動"
  return levels[0]?.rows.find(({ kind }) => kind === "Role")?.text ?? "主動"
}

// level 從 1 起算；數值列跟遊戲裡的技能資訊區塊同一種寫法，費用接在最後
export const skillAtLevel = (skill: InfoSkill, level: number): InfoSkillAtLevel => {
  const { rows, money } = skill.levels[level - 1]
  const { facts, effects } = skillInformation(rows)
  const cost = skill.mastery
    ? { label: "習得", text: "熟練度 Lv 5" }
    : { label: level === 1 ? "習得費用" : "升級費用", text: formatNumber(money) }
  return {
    tag: skillTag(skill),
    facts: [...facts.map(({ label, segments }) => ({ label, text: textOf(segments) })), cost],
    effects: effects.map(({ segments }) => textOf(segments)),
  }
}
