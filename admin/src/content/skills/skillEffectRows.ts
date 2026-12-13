import type { ContentElement } from "../shared/elements"
import type {
  EffectExtensionTrigger,
  EffectStackingTrigger,
  SkillAttackKind,
  SkillEffectVo,
  SkillEffectTrigger,
  SkillEffectWhen,
  SkillResource,
  SkillRole,
  SkillScalingVo,
  SkillStat,
  SkillTarget,
} from "./SkillVo"

export type EffectKind = SkillEffectVo["kind"]

export type EffectMode = "percent" | "amount" | "scaling" | "percentOfDamage" | "percentOfMaximum"

// 表單的一列效果：所有欄位都可能有值，mode 記住三擇一選了哪個；存檔時由 effectFromRow 只留該種類的欄位
export type EffectRow = {
  kind: EffectKind
  rounds: number
  mode?: EffectMode
  target?: SkillTarget
  stat?: SkillStat
  percent?: number
  amount?: number
  scaling?: SkillScalingVo[]
  percentOfDamage?: number
  percentOfMaximum?: number
  criticalMultiplier?: number
  chance?: number | null
  attackKind?: SkillAttackKind
  hits?: number
  uses?: number
  resource?: SkillResource
  element?: ContentElement
  // 只在這一級有出手時顯示與存檔
  when?: SkillEffectWhen
  trigger?: SkillEffectTrigger
  whileHitPointsBelow?: number
  role?: SkillRole
  // 觸發清掉時只剩數值，存檔時不寫
  stacking?: { trigger?: EffectStackingTrigger; maximum?: number }
  extension?: { trigger?: EffectExtensionTrigger; rounds?: number; maximum?: number }
  // 反射的回復；清空時是 null，存檔時不寫
  restore?: { percentOfMaximumHitPoints?: number | null }
  percentOfMaximumHitPoints?: number
}

// 沒有回合的種類：不顯示回合欄，也不能延長
export const withoutRounds = (kind: EffectKind) =>
  kind === "ResetCooldown" ||
  kind === "ArmorIgnore" ||
  kind === "ReduceCooldown" ||
  kind === "DamageCap"

// 有回合但不能延長的種類
export const extendable = (kind: EffectKind) => !withoutRounds(kind) && kind !== "Reflect"

const defaultScaling = (): SkillScalingVo[] => [{ basis: "Strength", ratio: 1 }]

export function defaultEffectRow(kind: EffectKind, rounds = 0): EffectRow {
  switch (kind) {
    case "StatChange":
      return { kind, rounds, target: "Caster", stat: "PhysicalDamage", mode: "percent", percent: 0 }
    case "BonusDamage":
      return { kind, rounds, attackKind: "Physical", scaling: defaultScaling() }
    case "MultiHit":
      return { kind, rounds, attackKind: "Physical", hits: 2 }
    case "DamageReduction":
      return { kind, rounds, attackKind: "Physical", percent: 0 }
    case "Restore":
      return { kind, rounds, resource: "HitPoints", mode: "scaling", scaling: defaultScaling() }
    case "Stun":
    case "Silence":
      return { kind, rounds, chance: 100 }
    case "PercentDamage":
    case "ElementAdvantage":
    case "BuffAmplify":
      return { kind, rounds, percent: 0 }
    case "DamageOverTime":
      return { kind, rounds, scaling: defaultScaling() }
    case "RestoreOverTime":
      return { kind, rounds, resource: "HitPoints", scaling: defaultScaling() }
    case "Endure":
      return { kind, rounds, uses: 1 }
    case "FreeSkillPoints":
    case "ActsFirst":
      return { kind, rounds }
    case "ReduceSkillPoints":
      return { kind, rounds, mode: "amount", amount: 0 }
    case "AttackElement":
    case "DefenseElement":
      return { kind, rounds, element: "Earth" }
    case "ResetCooldown":
      return { kind, rounds, when: "AnyStrikeHit" }
    case "ArmorIgnore":
      return { kind, rounds, percent: 0 }
    case "ReduceCooldown":
      return { kind, rounds, role: "Attack", amount: 1, trigger: "NormalAttackHit" }
    case "Reflect":
      return { kind, rounds, percent: 0 }
    case "DamageCap":
      return { kind, rounds, percentOfMaximumHitPoints: 0 }
  }
}

function modeOf(effect: SkillEffectVo): EffectMode | undefined {
  switch (effect.kind) {
    case "StatChange":
      return effect.scaling ? "scaling" : effect.amount !== undefined ? "amount" : "percent"
    case "Restore":
      return effect.scaling
        ? "scaling"
        : effect.percentOfDamage !== undefined
          ? "percentOfDamage"
          : "percentOfMaximum"
    case "ReduceSkillPoints":
      return effect.percentOfMaximum !== undefined ? "percentOfMaximum" : "amount"
    default:
      return undefined
  }
}

// 沒有回合的效果（ResetCooldown 等）在表單裡是 0，必填的回合欄才過得了
export const effectToRow = (effect: SkillEffectVo): EffectRow => ({
  ...(structuredClone(effect) as EffectRow),
  rounds: "rounds" in effect ? effect.rounds : 0,
  mode: modeOf(effect),
})

const scalingOf = (row: EffectRow) => (row.scaling ?? []).map((term) => ({ ...term }))

// 清空的選填機率不送出
const optionalChance = (row: EffectRow) =>
  row.chance === undefined || row.chance === null ? {} : { chance: row.chance }

// 有出手的一級：效果帶上選的生效時機；沒有出手時不寫 when。trigger、whileHitPointsBelow、extension 有值、
// 而且這一列的種類與對象有那個欄位時才寫（表單只對這些列顯示）
export const effectFromLevelRow = (row: EffectRow, hasStrikes: boolean): SkillEffectVo => {
  const onCaster = row.kind === "StatChange" && row.target === "Caster"
  const extension = row.extension
  return {
    ...effectFromRow(row),
    ...(hasStrikes && row.when !== undefined ? { when: row.when } : {}),
    ...(row.trigger === undefined ||
    row.trigger === null ||
    !(onCaster || row.kind === "ReduceCooldown")
      ? {}
      : { trigger: row.trigger }),
    ...(row.whileHitPointsBelow === undefined ||
    row.whileHitPointsBelow === null ||
    !(onCaster || row.kind === "DamageReduction")
      ? {}
      : { whileHitPointsBelow: row.whileHitPointsBelow }),
    ...(extension?.trigger === undefined || !extendable(row.kind)
      ? {}
      : {
          extension: {
            trigger: extension.trigger,
            rounds: extension.rounds ?? 0,
            maximum: extension.maximum ?? 0,
          },
        }),
  }
}

export function effectFromRow(row: EffectRow): SkillEffectVo {
  const { kind, rounds } = row
  switch (kind) {
    case "StatChange":
      return {
        kind,
        target: row.target ?? "Caster",
        stat: row.stat ?? "PhysicalDamage",
        ...(row.mode === "scaling"
          ? { scaling: scalingOf(row) }
          : row.mode === "amount"
            ? { amount: row.amount ?? 0 }
            : { percent: row.percent ?? 0 }),
        ...optionalChance(row),
        rounds,
      }
    case "BonusDamage":
      return {
        kind,
        attackKind: row.attackKind ?? "Physical",
        scaling: scalingOf(row),
        ...optionalChance(row),
        rounds,
      }
    case "MultiHit":
      return { kind, attackKind: row.attackKind ?? "Physical", hits: row.hits ?? 0, rounds }
    case "DamageReduction":
      return { kind, attackKind: row.attackKind ?? "Physical", percent: row.percent ?? 0, rounds }
    case "Restore":
      return {
        kind,
        resource: row.resource ?? "HitPoints",
        ...(row.mode === "percentOfDamage"
          ? {
              percentOfDamage: row.percentOfDamage ?? 0,
              ...(row.criticalMultiplier === undefined || row.criticalMultiplier === null
                ? {}
                : { criticalMultiplier: row.criticalMultiplier }),
            }
          : row.mode === "percentOfMaximum"
            ? { percentOfMaximum: row.percentOfMaximum ?? 0 }
            : { scaling: scalingOf(row) }),
        rounds,
      }
    case "Stun":
    case "Silence":
      return { kind, chance: row.chance ?? 0, rounds }
    case "PercentDamage":
    case "ElementAdvantage":
    case "BuffAmplify":
      return { kind, percent: row.percent ?? 0, rounds }
    case "DamageOverTime":
      return { kind, scaling: scalingOf(row), rounds }
    case "RestoreOverTime":
      return { kind, resource: row.resource ?? "HitPoints", scaling: scalingOf(row), rounds }
    case "Endure":
      return { kind, uses: row.uses ?? 1, rounds }
    case "FreeSkillPoints":
    case "ActsFirst":
      return { kind, rounds }
    case "ReduceSkillPoints":
      return {
        kind,
        ...(row.mode === "percentOfMaximum"
          ? { percentOfMaximum: row.percentOfMaximum ?? 0 }
          : { amount: row.amount ?? 0 }),
        rounds,
      }
    case "AttackElement":
    case "DefenseElement":
      return { kind, element: row.element ?? "Earth", rounds }
    case "ResetCooldown":
      return { kind }
    case "ArmorIgnore":
      return {
        kind,
        percent: row.percent ?? 0,
        ...(row.stacking?.trigger === undefined
          ? {}
          : { stacking: { trigger: row.stacking.trigger, maximum: row.stacking.maximum ?? 0 } }),
      }
    case "ReduceCooldown":
      return { kind, role: row.role ?? "Attack", amount: row.amount ?? 0 }
    case "Reflect": {
      const restore = row.restore?.percentOfMaximumHitPoints
      return {
        kind,
        percent: row.percent ?? 0,
        rounds,
        ...(restore === undefined || restore === null
          ? {}
          : { restore: { percentOfMaximumHitPoints: restore } }),
      }
    }
    case "DamageCap":
      return { kind, percentOfMaximumHitPoints: row.percentOfMaximumHitPoints ?? 0 }
  }
}
