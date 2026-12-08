import type { components } from "../api/schema"
import { jobBonusTargets } from "../content/jobs/jobBonuses"

type Breakdown = components["schemas"]["StatBreakdownResponse"]
type BreakdownValue = components["schemas"]["StatBreakdownValueResponse"]
type DamageBreakdown = components["schemas"]["DamageBreakdownResponse"]
type DamageTerm = components["schemas"]["DamageTermResponse"]

export const statLabels: Record<string, string> = {
  strength: "力量",
  intelligence: "智力",
  agility: "敏捷",
  spirit: "精神",
}

const targetLabel = (target: string) =>
  jobBonusTargets.find((candidate) => candidate.value === target)?.label ?? target

// 浮點數的和（例如 159.99999）只留到小數兩位
const number = (value: number) => String(Number(value.toFixed(2)))

const signed = (value: number) => (value > 0 ? `+${value}` : String(value))

const termsText = (terms: readonly DamageTerm[]) =>
  terms
    .map((term) => `${statLabels[term.stat] ?? term.stat} ${term.value} × ${number(term.weight)}`)
    .join(" ＋ ")

// 一個值一行：權重項（能力是「基礎」）、裝備與固定值的補正、百分比補正、結果
const valueLine = (value: BreakdownValue) => {
  const head =
    value.terms.length > 0 ? `${termsText(value.terms)} = ${value.base}` : `基礎 ${value.base}`
  const flats = [
    value.equipment !== 0 && `裝備 ${signed(value.equipment)}`,
    value.jobFlat !== 0 && `職業補正 ${signed(value.jobFlat)}`,
    value.proficiencyFlat !== 0 && `熟練度獎勵 ${signed(value.proficiencyFlat)}`,
  ].filter((part) => part !== false)
  const percents = [
    value.jobPercent !== 0 && `職業補正 ${signed(value.jobPercent)}%`,
    value.proficiencyPercent !== 0 && `熟練度獎勵 ${signed(value.proficiencyPercent)}%`,
  ].filter((part) => part !== false)
  return [
    `${targetLabel(value.target)}：${head}`,
    flats.length > 0 ? `，${flats.join("，")} = ${value.subtotal}` : "",
    percents.length > 0 ? `，${percents.join("，")} → ${value.value}` : "",
    value.floored ? "（低於 0，取 0）" : "",
  ].join("")
}

const damageLine = (label: string, damage: DamageBreakdown) =>
  `${label}：${termsText(damage.terms)} = ${number(damage.baseDamage)}，× 加乘 ${number(damage.multiplier)} ＋ 裝備 ${damage.equipmentAttack} → 上限 ${damage.maximum}；穩定度 ${damage.stability}% → 下限 ${damage.minimum}`

// 展開一個職業時列出的帳目：每個值一行，再加上會打的傷害各一行
export const breakdownLines = (breakdown: Breakdown): string[] => [
  ...breakdown.values.map(valueLine),
  ...(breakdown.physicalDamage ? [damageLine("物理傷害", breakdown.physicalDamage)] : []),
  ...(breakdown.magicDamage ? [damageLine("魔法傷害", breakdown.magicDamage)] : []),
]
