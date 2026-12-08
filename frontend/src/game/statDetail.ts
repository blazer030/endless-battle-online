import { formatNumber } from "./format"
import { jobBonusLabels, type JobBonusTarget } from "./jobBonus"
import type { DamageBreakdown, StatBreakdownValue, StatBreakdownVo } from "./statBreakdown"
import { statLabel } from "./stats"

// 能力明細頁（規格 character-screen「Stat detail page」）：數字都照 stat-breakdown 回應（含小計與傷害各項的乘積），
// 前端只組字串、不重算
export type StatDetailLine = {
  readonly label: string
  // 算式（「391 × 110%」「584.4 × 130%」），沒有時為 null
  readonly formula: string | null
  readonly value: string
  // subtotal：上框、值加粗；total／result：上框、大字；minimum：大字、不加框
  readonly kind: "item" | "subtotal" | "total" | "result" | "minimum"
}

export type StatDetailRow = {
  readonly key: string
  readonly name: string
  readonly result: string
  readonly lines: readonly StatDetailLine[]
}

export type StatDetailSections = {
  readonly stats: readonly StatDetailRow[]
  readonly combat: readonly StatDetailRow[]
}

const statTargets: readonly JobBonusTarget[] = ["Strength", "Intelligence", "Agility", "Spirit"]

// 物理傷害、魔法傷害排在這些前面
const combatTargets: readonly JobBonusTarget[] = [
  "PhysicalArmor",
  "MagicArmor",
  "PhysicalCritical",
  "MagicCritical",
  "PhysicalCriticalResistance",
  "MagicCriticalResistance",
  "Hit",
  "Evasion",
  "MagicResistance",
  "StatusResistance",
]

const minus = "−"

const plain = (value: number) =>
  value < 0 ? `${minus}${formatNumber(-value)}` : formatNumber(value)

const signed = (value: number, unit = "") =>
  `${value < 0 ? minus : "+"}${formatNumber(Math.abs(value))}${unit}`

// 最多一位小數（後端的和可能是 584.4000000000001）
const oneDecimal = (value: number) => {
  const rounded = Math.round(value * 10) / 10
  const text = Math.abs(rounded).toLocaleString("zh-TW", { maximumFractionDigits: 1 })
  return rounded < 0 ? `${minus}${text}` : text
}

const line = (
  label: string,
  value: string,
  kind: StatDetailLine["kind"] = "item",
  formula: string | null = null,
): StatDetailLine => ({ label, formula, value, kind })

const baseLine = (entry: StatBreakdownValue, statValue: (target: JobBonusTarget) => number) => {
  if (entry.base === 0) return []
  if (entry.fromStat !== null) {
    const source = entry.fromStat === "agility" ? "Agility" : "Spirit"
    return [
      line(statLabel(entry.fromStat), plain(entry.base), "item", `${plain(statValue(source))} ×10`),
    ]
  }
  if (entry.target === "PhysicalArmor" || entry.target === "MagicArmor") return []
  return [line("基礎", plain(entry.base))]
}

const valueLines = (
  entry: StatBreakdownValue,
  statValue: (target: JobBonusTarget) => number,
): StatDetailLine[] => {
  const items = [
    ...baseLine(entry, statValue),
    ...(entry.equipment === 0 ? [] : [line("裝備", signed(entry.equipment))]),
    ...(entry.jobFlat === 0 ? [] : [line("職業補正", signed(entry.jobFlat))]),
    ...(entry.proficiencyFlat === 0 ? [] : [line("熟練度獎勵", signed(entry.proficiencyFlat))]),
  ]
  const percent = entry.jobPercent + entry.proficiencyPercent
  const subtotal = entry.subtotal
  const percentLines = [
    ...(entry.jobPercent === 0 ? [] : [line("職業補正", signed(entry.jobPercent, "%"))]),
    ...(entry.proficiencyPercent === 0
      ? []
      : [line("熟練度獎勵", signed(entry.proficiencyPercent, "%"))]),
  ]
  // 算出來低於 0 被當成 0：寫到實際的小計，最後一行「最低 0」
  if (entry.floored) {
    return [
      ...items,
      line("小計", plain(subtotal), "subtotal"),
      ...percentLines,
      line("最低", plain(entry.value), "result"),
    ]
  }
  if (percentLines.length === 0) {
    if (items.length === 0) return [line("基礎", "0")]
    return items.length === 1 ? items : [...items, line("合計", plain(entry.value), "total")]
  }
  const formula =
    subtotal < 0
      ? `${plain(subtotal)} ＋ ${formatNumber(-subtotal)} × ${plain(percent)}%`
      : `${plain(subtotal)} × ${100 + percent}%`
  return [
    ...items,
    line("小計", plain(subtotal), "subtotal"),
    ...percentLines,
    line("", plain(entry.value), "result", formula),
  ]
}

const damageRow = (
  key: string,
  name: string,
  attackName: string,
  damage: DamageBreakdown,
): StatDetailRow => {
  const ceiling = [
    oneDecimal(damage.baseDamage),
    ...(damage.multiplier === 1 ? [] : [String(damage.multiplier)]),
    ...(damage.equipmentAttack === 0 ? [] : [`${100 + damage.equipmentAttack}%`]),
  ]
  return {
    key,
    name,
    result: formatNumber(damage.maximum),
    lines: [
      ...damage.terms.map((term) =>
        line(
          statLabel(term.stat),
          oneDecimal(term.product),
          "item",
          `${formatNumber(term.value)} × ${term.weight}`,
        ),
      ),
      line("基礎傷害", oneDecimal(damage.baseDamage), "subtotal"),
      ...(damage.multiplier === 1 ? [] : [line("職業倍率", `×${damage.multiplier}`)]),
      ...(damage.equipmentAttack === 0
        ? []
        : [line(attackName, signed(damage.equipmentAttack, "%"))]),
      line("上限", formatNumber(damage.maximum), "result", ceiling.join(" × ")),
      line(
        "下限",
        formatNumber(damage.minimum),
        "minimum",
        `${formatNumber(damage.maximum)} × 穩定度 ${damage.stability}%`,
      ),
    ],
  }
}

export const statDetailSections = (breakdown: StatBreakdownVo): StatDetailSections => {
  const entryOf = (target: JobBonusTarget) => {
    const entry = breakdown.values.find((candidate) => candidate.target === target)
    if (entry === undefined) throw new Error(`能力明細少了 ${target}`)
    return entry
  }
  const statValue = (target: JobBonusTarget) => entryOf(target).value
  const rowOf = (target: JobBonusTarget): StatDetailRow => {
    const entry = entryOf(target)
    return {
      key: target,
      name: jobBonusLabels[target],
      result: plain(entry.value),
      lines: valueLines(entry, statValue),
    }
  }
  const { physicalDamage, magicDamage } = breakdown
  return {
    stats: statTargets.map(rowOf),
    combat: [
      ...(physicalDamage === null
        ? []
        : [damageRow("PhysicalDamage", "物理傷害", "裝備物理攻擊", physicalDamage)]),
      ...(magicDamage === null
        ? []
        : [damageRow("MagicDamage", "魔法傷害", "裝備魔法攻擊", magicDamage)]),
      ...combatTargets.map(rowOf),
    ],
  }
}
