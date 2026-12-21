import { effectFromLevelRow, effectFromRow, effectToRow, type EffectRow } from "./skillEffectRows"
import {
  hasDamageType,
  isStatSource,
  SkillVo,
  type SkillStrikeVo,
  type StrikeModifierKind,
  type StrikeModifierVo,
  type StrikeDamageType,
  type StrikeJudgedSide,
  type StrikeSource,
  type StrikeWhen,
  type SkillBasis,
  type SkillConditionVo,
  type SkillCostVo,
  type SkillLevelVo,
  type SkillRole,
  type SkillSlotType,
  type SkillTiming,
} from "./SkillVo"

export type ConditionRow = {
  kind: SkillConditionVo["kind"]
  percent?: number
  stat?: SkillBasis
}

export type CostMode = "amount" | "percent" | "all" | "percentOfCurrent"

// 表單每列多一個 mode 記住四擇一選了哪個；存檔時只留該種類與方式的欄位
export type CostRow = {
  kind: SkillCostVo["kind"]
  mode: CostMode
  amount?: number
  percent?: number
  percentOfCurrent?: number
  maximum?: number
}

// 調整的一列：數值依種類放在 percent 或 amount；清空的機率與對手 HP 門檻是 null
export type ModifierRow = {
  kind: StrikeModifierKind
  percent?: number
  amount?: number
  chance?: number | null
  opponentHitPointsBelow?: number | null
  // 對手 HP 比例高於自己時才算；沒勾時不存
  opponentHitPointsShareAboveOwn?: boolean
}

// 出手清單的一筆；判定面只在來源是能力時存，下數是 1 時不存，沒有調整、命中後效果時不存那個清單
export type StrikeRow = {
  source: StrikeSource
  // 來源是兩面時用 physicalPercent、magicPercent，其他來源用 percent；沒用到的不存
  percent: number | null
  physicalPercent: number | null
  magicPercent: number | null
  hits: number
  damageType: StrikeDamageType
  judgedAs: StrikeJudgedSide
  modifiers: ModifierRow[]
  onHit: EffectRow[]
  // 前面每一筆都命中才打；照常出手時沒有
  when?: StrikeWhen | null
  // 視為普通攻擊；不勾時不存
  countsAsNormalAttack?: boolean
}

export type LevelRow = {
  learningCost: number
  cooldown: number
  conditions: ConditionRow[]
  costs: CostRow[]
  effects: EffectRow[]
  strikes: StrikeRow[]
  // 出手延後的回合；清空時是 null，存檔時不寫
  strikeDelayRounds?: number | null
}

export type SkillFormValues = {
  id: string
  name: string
  slotType: SkillSlotType
  timing: SkillTiming
  role: SkillRole
  description: string
  maxLevel: number
  // 空字串代表沒有前置技能
  prerequisiteSkillId: string
  prerequisiteLevel: number | null
  jobIds: string[]
  levels: LevelRow[]
}

export const blankStrikeRow: StrikeRow = {
  source: "PhysicalDamage",
  percent: 100,
  physicalPercent: null,
  magicPercent: null,
  hits: 1,
  damageType: "Physical",
  judgedAs: "Physical",
  modifiers: [],
  onHit: [],
}

// 傷害倍率、無視護甲用百分比，命中率、暴擊率用百分點，必定命中、必定暴擊沒有數值
export const modifierValueField = (kind: StrikeModifierKind): "percent" | "amount" | null =>
  kind === "DamageMultiplier" ||
  kind === "IgnoreArmor" ||
  kind === "DamagePerSkillPointSpent" ||
  kind === "TrueDamageShare"
    ? "percent"
    : kind === "HitRate" || kind === "CriticalChance"
      ? "amount"
      : null

// 每消耗 1 SP 加傷害、一部分轉真實傷害沒有機率
export const hasChance = (kind: StrikeModifierKind) =>
  kind !== "DamagePerSkillPointSpent" && kind !== "TrueDamageShare"

// 只有傷害倍率可以看對手的 HP
export const hasOpponentThreshold = (kind: StrikeModifierKind) => kind === "DamageMultiplier"

const modifierFromRow = (row: ModifierRow): StrikeModifierVo => {
  const field = modifierValueField(row.kind)
  return {
    kind: row.kind,
    ...(field === null ? {} : { [field]: row[field] ?? 0 }),
    ...(row.chance === undefined || row.chance === null || !hasChance(row.kind)
      ? {}
      : { chance: row.chance }),
    ...(row.opponentHitPointsBelow === undefined ||
    row.opponentHitPointsBelow === null ||
    !hasOpponentThreshold(row.kind)
      ? {}
      : { opponentHitPointsBelow: row.opponentHitPointsBelow }),
    ...(row.opponentHitPointsShareAboveOwn === true && hasOpponentThreshold(row.kind)
      ? { opponentHitPointsShareAboveOwn: true }
      : {}),
  }
}

const blankLevel: LevelRow = {
  learningCost: 0,
  cooldown: 0,
  conditions: [],
  costs: [],
  effects: [],
  strikes: [],
}

export const blankSkillValues: SkillFormValues = {
  id: "",
  name: "",
  slotType: "Active",
  timing: "BeforeAttack",
  role: "Support",
  description: "",
  maxLevel: 1,
  prerequisiteSkillId: "",
  prerequisiteLevel: null,
  jobIds: [],
  levels: [blankLevel],
}

export const defaultConditionRow = (kind: ConditionRow["kind"]): ConditionRow => {
  switch (kind) {
    case "Chance":
      return { kind, percent: 100 }
    case "HitPointsBelow":
    case "SkillPointsBelow":
      return { kind, percent: 50 }
    case "HitPointsBelowOpponent":
      return { kind }
    case "StatAbove":
      return { kind, stat: "Strength" }
    case "PetAbsentOrHitPointsBelow":
    case "AllyHitPointsBelow":
      return { kind, percent: 50 }
  }
}

export const defaultCostRow = (kind: CostRow["kind"]): CostRow => ({
  kind,
  mode: "amount",
  amount: 0,
})

const conditionToRow = (condition: SkillConditionVo): ConditionRow => ({ ...condition })

function conditionFromRow(row: ConditionRow): SkillConditionVo {
  switch (row.kind) {
    case "Chance":
    case "HitPointsBelow":
    case "SkillPointsBelow":
      return { kind: row.kind, percent: row.percent ?? 0 }
    case "HitPointsBelowOpponent":
      return { kind: row.kind }
    case "StatAbove":
      return { kind: row.kind, stat: row.stat ?? "Strength" }
    case "PetAbsentOrHitPointsBelow":
    case "AllyHitPointsBelow":
      return { kind: row.kind, percent: row.percent ?? 0 }
  }
}

function costToRow(cost: SkillCostVo): CostRow {
  const mode: CostMode =
    "all" in cost && cost.all === true
      ? "all"
      : "percentOfCurrent" in cost && cost.percentOfCurrent !== undefined
        ? "percentOfCurrent"
        : "percent" in cost && cost.percent !== undefined
          ? "percent"
          : "amount"
  return { ...cost, mode } as CostRow
}

function costFromRow(row: CostRow): SkillCostVo {
  if (row.kind === "Money") {
    return { kind: row.kind, amount: row.amount ?? 0 }
  }
  if (row.mode === "percent") {
    return { kind: row.kind, percent: row.percent ?? 0 }
  }
  if (row.mode === "all" && row.kind === "SkillPoints") {
    return { kind: row.kind, all: true }
  }
  if (row.mode === "percentOfCurrent" && row.kind === "SkillPoints") {
    return {
      kind: row.kind,
      percentOfCurrent: row.percentOfCurrent ?? 0,
      ...(row.maximum === undefined || row.maximum === null ? {} : { maximum: row.maximum }),
    }
  }
  return { kind: row.kind, amount: row.amount ?? 0 }
}

const strikeToRow = (strike: SkillStrikeVo): StrikeRow => ({
  ...strike,
  percent: strike.percent ?? null,
  physicalPercent: strike.physicalPercent ?? null,
  magicPercent: strike.magicPercent ?? null,
  hits: strike.hits ?? 1,
  damageType: strike.damageType ?? blankStrikeRow.damageType,
  judgedAs: strike.judgedAs ?? blankStrikeRow.judgedAs,
  modifiers: (strike.modifiers ?? []).map((modifier) => ({ ...modifier })),
  onHit: (strike.onHit ?? []).map(effectToRow),
})

// 必填的倍率由表單規則擋下，這裡空白當 0；第一筆不寫 when（移除前面的出手後，原本等待的那筆可能變成第一筆）
const strikeFromRow = (
  {
    source,
    percent,
    physicalPercent,
    magicPercent,
    hits,
    damageType,
    judgedAs,
    modifiers,
    onHit,
    when,
    countsAsNormalAttack,
  }: StrikeRow,
  index: number,
): SkillStrikeVo => ({
  source,
  ...(source === "BothDamage"
    ? { physicalPercent: physicalPercent ?? 0, magicPercent: magicPercent ?? 0 }
    : { percent: percent ?? 0 }),
  ...(hits === 1 ? {} : { hits }),
  ...(hasDamageType(source) ? { damageType } : {}),
  ...(isStatSource(source) ? { judgedAs } : {}),
  ...(modifiers.length > 0 ? { modifiers: modifiers.map(modifierFromRow) } : {}),
  ...(onHit.length > 0 ? { onHit: onHit.map(effectFromRow) } : {}),
  ...(index === 0 || when === undefined || when === null ? {} : { when }),
  ...(countsAsNormalAttack === true ? { countsAsNormalAttack } : {}),
})

const levelToRow = (level: SkillLevelVo): LevelRow => ({
  learningCost: level.learningCost,
  cooldown: level.cooldown,
  conditions: level.conditions.map(conditionToRow),
  costs: level.costs.map(costToRow),
  effects: level.effects.map(effectToRow),
  strikes: (level.strikes ?? []).map(strikeToRow),
  strikeDelayRounds: level.strikeDelayRounds ?? null,
})

// 不能有出手清單的技能（攻擊技能與普通攻擊命中後的技能以外）或出手清單是空的時，該級沒有 strikes 與延後回合，效果也不寫生效時機
const levelFromRow = (row: LevelRow, index: number, withStrikes: boolean): SkillLevelVo => {
  const hasStrikes = withStrikes && row.strikes.length > 0
  return {
    level: index + 1,
    learningCost: row.learningCost,
    cooldown: row.cooldown,
    conditions: row.conditions.map(conditionFromRow),
    costs: row.costs.map(costFromRow),
    effects: row.effects.map((effect) =>
      effectFromLevelRow(effect, hasStrikes, row.conditions.length === 0),
    ),
    ...(hasStrikes ? { strikes: row.strikes.map(strikeFromRow) } : {}),
    ...(!hasStrikes || row.strikeDelayRounds === undefined || row.strikeDelayRounds === null
      ? {}
      : { strikeDelayRounds: row.strikeDelayRounds }),
  }
}

export const skillToValues = (skill: SkillVo): SkillFormValues => ({
  id: skill.id,
  name: skill.name,
  slotType: skill.slotType,
  timing: skill.timing,
  role: skill.role,
  description: skill.description,
  maxLevel: skill.maxLevel,
  prerequisiteSkillId: skill.prerequisite?.skillId ?? "",
  prerequisiteLevel: skill.prerequisite?.level ?? null,
  jobIds: [...skill.jobIds],
  levels: skill.levels.map(levelToRow),
})

// 等級上限改變時在最後增減等級；新增的一級從前一級複製
export function resizeLevels(levels: readonly LevelRow[], maxLevel: number): LevelRow[] {
  const resized = levels.slice(0, maxLevel)
  while (resized.length < maxLevel) {
    resized.push(structuredClone(resized.at(-1) ?? blankLevel))
  }
  return resized
}

// 攻擊技能與普通攻擊命中後的技能才能有出手清單
const takesStrikes = (role: SkillRole, timing: SkillTiming) =>
  role === "Attack" || timing === "AfterNormalAttackHit"

// 效果預覽用：表單裡的一級照存檔時的寫法轉出來
export const levelPreviewOf = (
  row: LevelRow,
  index: number,
  role: SkillRole,
  timing: SkillTiming,
): SkillLevelVo => levelFromRow(row, index, takesStrikes(role, timing))

export const skillFromValues = (values: SkillFormValues): SkillVo =>
  SkillVo.create({
    id: values.id.trim(),
    name: values.name,
    slotType: values.slotType,
    timing: values.timing,
    role: values.role,
    description: values.description,
    maxLevel: values.maxLevel,
    prerequisite:
      values.prerequisiteSkillId === ""
        ? null
        : { skillId: values.prerequisiteSkillId, level: values.prerequisiteLevel ?? 1 },
    jobIds: values.jobIds,
    levels: resizeLevels(values.levels, values.maxLevel).map((row, index) =>
      levelFromRow(row, index, takesStrikes(values.role, values.timing)),
    ),
  })
