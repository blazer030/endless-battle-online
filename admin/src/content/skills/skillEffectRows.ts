import type { SkillEffectElement } from "../shared/elements"
import type {
  AllyTarget,
  EffectExtensionTrigger,
  EffectStackingTrigger,
  SkillArmor,
  SkillAttackKind,
  SkillEffectVo,
  SkillEffectTrigger,
  SkillEffectWhen,
  SkillResource,
  SkillRole,
  SkillScalingVo,
  SkillStat,
  SkillTarget,
  StrikeDamageType,
} from "./SkillVo"

export type EffectKind = SkillEffectVo["kind"]

export type Recipient = "Caster" | AllyTarget

// 有對象可選（施放者或我方）的種類
export const hasRecipient = (kind: EffectKind) =>
  kind === "Restore" || kind === "RestoreOverTime" || kind === "Cleanse"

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
  // 回復的低血加倍；清空時是 null，兩格都空才不存
  lowHitPoints?: { below?: number | null; multiplier?: number | null } | null
  chance?: number | null
  attackKind?: SkillAttackKind
  hits?: number
  uses?: number
  resource?: SkillResource
  element?: SkillEffectElement
  // 只和 Random 一起存檔
  excludeDisadvantaged?: boolean
  damagePercent?: number
  // 持續傷害的疊層；清空時是 null，兩格都空才不存
  layers?: { perApplication?: number | null; maximum?: number | null } | null
  // 強化持續傷害可以暴擊；不勾時不寫
  critical?: boolean
  // 只在這一級有出手時顯示與存檔
  when?: SkillEffectWhen
  trigger?: SkillEffectTrigger
  whileHitPointsBelow?: number
  role?: SkillRole
  // 觸發清掉時只剩數值，存檔時不寫；回合清空時是 null、落空歸零不勾時不寫
  stacking?: {
    trigger?: EffectStackingTrigger
    maximum?: number
    rounds?: number | null
    resetOnMiss?: boolean
  }
  extension?: { trigger?: EffectExtensionTrigger; rounds?: number; maximum?: number }
  // 反射的回復；清空時是 null，存檔時不寫
  restore?: { percentOfMaximumHitPoints?: number | null }
  percentOfMaximumHitPoints?: number
  alwaysHit?: boolean
  alwaysCritical?: boolean
  opponentHitPointsBelow?: number
  count?: number
  hitPointsBelow?: number
  // 開場回合；清空時是 null，存檔時不寫
  openingRounds?: number | null
  // 封鎖的機率加成；清空時是 null，兩格都空才不存
  chanceBonus?: { opponentHitPointsAbove?: number | null; amount?: number | null } | null
  // 每回合回復要等增益；不勾時不寫
  whileBuffed?: boolean
  // 回復、每回合回復與解除減益的對象：施放者時不寫 target
  recipient?: Recipient
  // 改用另一種護甲：哪一種傷害、改用哪一種護甲
  damageType?: StrikeDamageType
  armor?: SkillArmor
  // 寵物登場要不要擲登場率
  rolled?: boolean
  // 寵物補一下的加成；清空時是 null，兩格都空才不存
  bonus?: { petHitPointsAbove?: number | null; percent?: number | null } | null
}

// 沒有回合的種類：不顯示回合欄，也不能延長
export const withoutRounds = (kind: EffectKind) =>
  kind === "ResetCooldown" ||
  kind === "ArmorIgnore" ||
  kind === "ReduceCooldown" ||
  kind === "DamageCap" ||
  kind === "GuaranteedStrike" ||
  kind === "Execute" ||
  kind === "Cleanse" ||
  kind === "Rescue" ||
  kind === "CastAmplify" ||
  kind === "ShortenCooldown" ||
  kind === "NextHit" ||
  kind === "DamageOverTimeBoost" ||
  kind === "PetAssist" ||
  kind === "PetEntry" ||
  kind === "PetRestore" ||
  kind === "PetRevive"

// 可以只在開場幾回合有效的種類（命中後的效果不行）
export const openable = (kind: EffectKind) => kind === "StatChange" || kind === "Stun"

// 有回合但不能延長的種類
export const extendable = (kind: EffectKind) =>
  !withoutRounds(kind) &&
  kind !== "Reflect" &&
  kind !== "ArmorSubstitution" &&
  kind !== "DamageToSkillPoints" &&
  kind !== "PetAlwaysActs"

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
      return {
        kind,
        rounds,
        resource: "HitPoints",
        mode: "scaling",
        scaling: defaultScaling(),
        recipient: "Caster",
      }
    case "Stun":
    case "Silence":
      return { kind, rounds, chance: 100 }
    case "PercentDamage":
    case "ElementAdvantage":
    case "BuffAmplify":
      return { kind, rounds, percent: 0 }
    case "DamageOverTime":
      return { kind, rounds, scaling: defaultScaling() }
    case "DamageOverTimeBoost":
      return { kind, rounds: 0 }
    case "RestoreOverTime":
      return {
        kind,
        rounds,
        resource: "HitPoints",
        mode: "scaling",
        scaling: defaultScaling(),
        recipient: "Caster",
      }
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
    case "GuaranteedStrike":
      return { kind, rounds: 0, alwaysHit: true, alwaysCritical: true, trigger: "Evaded" }
    case "Execute":
      return { kind, rounds: 0, opponentHitPointsBelow: 15, trigger: "CriticalHit" }
    case "Cleanse":
      return { kind, rounds: 0, count: 1, recipient: "Caster" }
    case "Rescue":
      return { kind, rounds: 0, hitPointsBelow: 25, percentOfMaximumHitPoints: 40, uses: 1 }
    case "CastAmplify":
      return { kind, rounds: 0, chance: 25, percent: 100 }
    case "ArmorSubstitution":
      return { kind, rounds, damageType: "Physical", armor: "MagicArmor" }
    case "DamageToSkillPoints":
      return { kind, rounds, percent: 50 }
    case "ShortenCooldown":
      return { kind, rounds: 0, percent: 50, when: "AnyStrikeHit" }
    case "NextHit":
      return { kind, rounds: 0, damagePercent: 30 }
    case "PetAssist":
      return { kind, rounds: 0, percent: 80 }
    case "PetEntry":
      return { kind, rounds: 0, rolled: false }
    case "PetRestore":
      return { kind, rounds: 0, percentOfMaximumHitPoints: 15 }
    case "PetAlwaysActs":
      return { kind, rounds }
    case "PetRevive":
      return { kind, rounds: 0, uses: 1, percentOfMaximumHitPoints: 30 }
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
    case "RestoreOverTime":
      return effect.percentOfMaximum !== undefined ? "percentOfMaximum" : "scaling"
    default:
      return undefined
  }
}

// 沒有回合的效果（ResetCooldown 等）與沒寫回合的寵物零件在表單裡是 0，必填的回合欄才過得了
// 回復與淨化的 target 在表單裡是對象欄（recipient），不和能力增減的 target 共用
export const effectToRow = (effect: SkillEffectVo): EffectRow => {
  const row = {
    ...(structuredClone(effect) as EffectRow),
    rounds: "rounds" in effect ? (effect.rounds ?? 0) : 0,
    mode: modeOf(effect),
  }
  if (!hasRecipient(effect.kind)) return row
  delete row.target
  return { ...row, recipient: "target" in effect && effect.target === "Ally" ? "Ally" : "Caster" }
}

const allyTargetOf = (row: EffectRow) =>
  row.recipient === "Ally" ? { target: "Ally" as const } : {}

const scalingOf = (row: EffectRow) => (row.scaling ?? []).map((term) => ({ ...term }))

// 低血加倍兩格都空才不送；只填一格時照樣送出、缺的給 0，由後端擋下（同 extension、stacking）
const lowHitPointsOf = (row: EffectRow) => {
  const below = row.lowHitPoints?.below ?? null
  const multiplier = row.lowHitPoints?.multiplier ?? null
  return below === null && multiplier === null
    ? {}
    : { lowHitPoints: { below: below ?? 0, multiplier: multiplier ?? 0 } }
}

// 疊層兩格都空才不送；只填一格時照樣送出、缺的給 0，由後端擋下（同低血加倍）
const layersOf = (row: EffectRow) => {
  const perApplication = row.layers?.perApplication ?? null
  const maximum = row.layers?.maximum ?? null
  return perApplication === null && maximum === null
    ? {}
    : { layers: { perApplication: perApplication ?? 0, maximum: maximum ?? 0 } }
}

// 機率加成兩格都空才不送；只填一格時照樣送出、缺的給 0，由後端擋下（同低血加倍）
const chanceBonusOf = (row: EffectRow) => {
  const above = row.chanceBonus?.opponentHitPointsAbove ?? null
  const amount = row.chanceBonus?.amount ?? null
  return above === null && amount === null
    ? {}
    : { chanceBonus: { opponentHitPointsAbove: above ?? 0, amount: amount ?? 0 } }
}

// 加成兩格都空才不送；只填一格時照樣送出、缺的給 0，由後端擋下（同低血加倍）
const petAssistBonusOf = (row: EffectRow) => {
  const above = row.bonus?.petHitPointsAbove ?? null
  const percent = row.bonus?.percent ?? null
  return above === null && percent === null
    ? {}
    : { bonus: { petHitPointsAbove: above ?? 0, percent: percent ?? 0 } }
}

// 累加的觸發清掉時不送；最多層數空白給 0，由後端擋下（同 extension）
const stackingOf = (row: EffectRow) => {
  const stacking = row.stacking
  return stacking?.trigger === undefined
    ? {}
    : {
        stacking: {
          trigger: stacking.trigger,
          maximum: stacking.maximum ?? 0,
          ...(stacking.rounds === undefined || stacking.rounds === null
            ? {}
            : { rounds: stacking.rounds }),
          ...(stacking.resetOnMiss === true ? { resetOnMiss: true } : {}),
        },
      }
}

// 累加只給作用在自己身上、用百分比的能力增減，技能發動機率除外（表單只對這些列、而且只在沒有發動條件的一級顯示）
export const stackable = (row: {
  kind?: EffectKind
  target?: SkillTarget
  stat?: SkillStat
  mode?: EffectMode
}) =>
  row.kind === "StatChange" &&
  row.target === "Caster" &&
  row.stat !== "SkillActivationChance" &&
  row.mode === "percent"

// 清空的選填機率不送出
const optionalChance = (row: EffectRow) =>
  row.chance === undefined || row.chance === null ? {} : { chance: row.chance }

// 有出手的一級：效果帶上選的生效時機；沒有出手時不寫 when。trigger、whileHitPointsBelow、extension、openingRounds 有值、
// 而且這一列的種類與對象有那個欄位時才寫（表單只對這些列顯示）
export const effectFromLevelRow = (
  row: EffectRow,
  hasStrikes: boolean,
  alwaysOn = true,
): SkillEffectVo => {
  const onCaster = row.kind === "StatChange" && row.target === "Caster"
  // 對象我方或寵物的能力增減不能延長、也沒有開場回合
  const ownSide = row.kind === "StatChange" && (row.target === "OwnSide" || row.target === "Pet")
  const extension = row.extension
  const triggered =
    onCaster ||
    row.kind === "ReduceCooldown" ||
    row.kind === "GuaranteedStrike" ||
    row.kind === "Execute"
  // 有發動條件的一級不給能力增減累加，存檔也不寫
  const converted = effectFromRow(row)
  const effect =
    !alwaysOn && converted.kind === "StatChange" && "stacking" in converted
      ? (Object.fromEntries(
          Object.entries(converted).filter(([key]) => key !== "stacking"),
        ) as SkillEffectVo)
      : converted
  return {
    ...effect,
    ...(hasStrikes && row.when !== undefined ? { when: row.when } : {}),
    ...(row.trigger === undefined || row.trigger === null || !triggered
      ? {}
      : { trigger: row.trigger }),
    ...(row.whileHitPointsBelow === undefined ||
    row.whileHitPointsBelow === null ||
    !(onCaster || row.kind === "DamageReduction")
      ? {}
      : { whileHitPointsBelow: row.whileHitPointsBelow }),
    ...(extension?.trigger === undefined || ownSide || !extendable(row.kind)
      ? {}
      : {
          extension: {
            trigger: extension.trigger,
            rounds: extension.rounds ?? 0,
            maximum: extension.maximum ?? 0,
          },
        }),
    ...(row.openingRounds === undefined ||
    row.openingRounds === null ||
    ownSide ||
    !openable(row.kind)
      ? {}
      : { openingRounds: row.openingRounds }),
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
        ...(row.target === "Pet" ? {} : optionalChance(row)),
        rounds,
        ...(stackable(row) ? stackingOf(row) : {}),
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
        ...lowHitPointsOf(row),
        ...allyTargetOf(row),
      }
    case "Stun":
      return { kind, chance: row.chance ?? 0, rounds }
    case "Silence":
      return { kind, chance: row.chance ?? 0, rounds, ...chanceBonusOf(row) }
    case "PercentDamage":
    case "ElementAdvantage":
    case "BuffAmplify":
      return { kind, percent: row.percent ?? 0, rounds }
    case "DamageOverTime":
      return { kind, scaling: scalingOf(row), rounds, ...layersOf(row) }
    // 兩個欄位沒填就不送，至少要一項由後端擋下
    case "DamageOverTimeBoost":
      return {
        kind,
        ...(row.percent === undefined || row.percent === null ? {} : { percent: row.percent }),
        ...(row.critical === undefined ? {} : { critical: row.critical }),
        rounds,
      }
    case "RestoreOverTime":
      return {
        kind,
        resource: row.resource ?? "HitPoints",
        ...(row.mode === "percentOfMaximum"
          ? { percentOfMaximum: row.percentOfMaximum ?? 0 }
          : { scaling: scalingOf(row) }),
        rounds,
        ...(row.whileBuffed === true ? { whileBuffed: true } : {}),
        ...allyTargetOf(row),
      }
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
      return {
        kind,
        element: row.element ?? "Earth",
        ...(row.element === "Random" && row.excludeDisadvantaged !== undefined
          ? { excludeDisadvantaged: row.excludeDisadvantaged }
          : {}),
        rounds,
      }
    case "ResetCooldown":
      return { kind }
    case "ArmorIgnore":
      return {
        kind,
        percent: row.percent ?? 0,
        ...stackingOf(row),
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
    // 回合一定是 0（觸發後只到下一次出手、暴擊當下）
    case "GuaranteedStrike":
      return {
        kind,
        alwaysHit: row.alwaysHit ?? false,
        alwaysCritical: row.alwaysCritical ?? false,
        rounds: 0,
      }
    case "Execute":
      return { kind, opponentHitPointsBelow: row.opponentHitPointsBelow ?? 0, rounds: 0 }
    case "Cleanse":
      return { kind, count: row.count ?? 1, rounds: 0, ...allyTargetOf(row) }
    case "Rescue":
      return {
        kind,
        hitPointsBelow: row.hitPointsBelow ?? 0,
        percentOfMaximumHitPoints: row.percentOfMaximumHitPoints ?? 0,
        uses: row.uses ?? 1,
        rounds: 0,
      }
    case "CastAmplify":
      return { kind, chance: row.chance ?? 0, percent: row.percent ?? 0, rounds: 0 }
    case "ArmorSubstitution":
      return {
        kind,
        damageType: row.damageType ?? "Physical",
        armor: row.armor ?? "MagicArmor",
        rounds,
      }
    case "DamageToSkillPoints":
      return { kind, percent: row.percent ?? 0, rounds }
    case "ShortenCooldown":
      return { kind, percent: row.percent ?? 0 }
    // 兩個欄位沒填就不送，至少要一項由後端擋下
    case "NextHit":
      return {
        kind,
        ...(row.damagePercent === undefined || row.damagePercent === null
          ? {}
          : { damagePercent: row.damagePercent }),
        ...(row.alwaysCritical === undefined ? {} : { alwaysCritical: row.alwaysCritical }),
      }
    // 以下沒有回合的寵物零件一律寫 rounds 0（內容檔都寫出 rounds）；必定命中不勾時不寫
    case "PetAssist":
      return {
        kind,
        percent: row.percent ?? 0,
        ...(row.alwaysHit === true ? { alwaysHit: true } : {}),
        ...petAssistBonusOf(row),
        rounds: 0,
      }
    case "PetEntry":
      return { kind, rolled: row.rolled ?? false, rounds: 0 }
    case "PetRestore":
      return { kind, percentOfMaximumHitPoints: row.percentOfMaximumHitPoints ?? 0, rounds: 0 }
    case "PetAlwaysActs":
      return { kind, rounds }
    case "PetRevive":
      return {
        kind,
        uses: row.uses ?? 1,
        percentOfMaximumHitPoints: row.percentOfMaximumHitPoints ?? 0,
        rounds: 0,
      }
  }
}
