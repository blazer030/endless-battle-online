// 模擬戰鬥的紀錄：事件整理成一列一個動作
import {
  skillOpponent,
  strikeCritical,
  strikeHit,
  type AttackEvent,
  type BattleEvent,
  type CombatSide,
  type PotionEvent,
  type SkillEvent,
  type SkillTriggerKind,
} from "./battleEvents"
import type {
  BattleSimulationVo,
  BattleSnapshot,
  BattleStatus,
  SideSnapshot,
} from "./battleSimulation"
import type { DamageType } from "./character"
import { formatNumber } from "./format"
import { applyToStage, initialStageState, type StageState } from "./stageModel"

export type RowSide = "player" | "monster" | "pet" | "neutral"

export type RowIcon =
  | { readonly kind: "skill"; readonly skillId: string }
  | { readonly kind: "item"; readonly itemId: string }
  | { readonly kind: "letter"; readonly text: string }

export type RowTag = { readonly text: string; readonly tone: "plain" | "restore" | "nextHit" }

// Other 是分不出種類的傷害（反射）；damage 是 null 表示這一份沒中
export type RowPart = { readonly kind: DamageType | "Other"; readonly damage: number | null }

export type RowLine =
  // number 只在這個動作有好幾下時有；total 只在有兩份以上時有
  | {
      readonly kind: "hit"
      readonly number: number | null
      readonly parts: readonly RowPart[]
      readonly critical: boolean
      readonly notes: readonly string[]
      readonly total: number | null
    }
  | {
      readonly kind: "trigger"
      readonly skillId: string
      readonly skillName: string
      readonly text: string
    }
  | { readonly kind: "note"; readonly text: string }

export type SimulationRow = {
  // 第一回合之前是 null
  readonly round: number | null
  readonly side: RowSide
  readonly icon: RowIcon
  readonly name: string
  readonly tags: readonly RowTag[]
  readonly lines: readonly RowLine[]
  // 被打那方剩下的 HP，補 SP 時是 SP
  readonly remaining: string | null
  // 這個動作是哪一招
  readonly skillId: string | null
  // 這個動作觸發了哪幾招，一次觸發一個
  readonly triggers: readonly string[]
  // 這一列自己的事件（含前面的回合事件），照順序；連打中間可能插著別列的事件
  readonly events: readonly number[]
  // 這一列播完時戰鬥走到第幾個事件
  readonly lastEvent: number
  readonly snapshot: BattleSnapshot
}

type DraftRow = {
  round: number | null
  side: RowSide
  icon: RowIcon
  name: string
  tags: RowTag[]
  lines: RowLine[]
  remaining: string | null
  skillId: string | null
  // 哪一方打的，接得住之後的每一下；不是出手的列是 null
  attacker: CombatSide | null
  // 命中時觸發的效果自己的列：同一招還在打時，後面幾下不算它的
  isOnHitEffect: boolean
  triggers: string[]
  events: number[]
}

const rowSides: Record<CombatSide, RowSide> = { Player: "player", Monster: "monster", Pet: "pet" }

const letter = (text: string): RowIcon => ({ kind: "letter", text })
const plain = (text: string): RowTag => ({ text, tone: "plain" })
const restore = (text: string): RowTag => ({ text, tone: "restore" })
const note = (text: string): RowLine => ({ kind: "note", text })

const triggerTags: Record<SkillTriggerKind, string> = {
  FollowUp: "追擊",
  Endured: "撐住",
  Reflected: "反射",
  Executed: "斬殺",
  Rescued: "救援",
  Amplified: "放大",
  Delayed: "延遲落下",
  PetRevived: "回場",
}

const partOrder: readonly RowPart["kind"][] = ["Physical", "Magic", "True"]

// 各份依種類加總：不過護甲的部分拆成真實傷害；全部沒中時沒有份
const hitParts = ({ parts }: AttackEvent): RowPart[] => {
  const landed = parts.filter(({ hit }) => hit)
  if (landed.length === 0) return []
  const pieces = landed.flatMap(({ damageType, damage, trueDamage }) => [
    ...(damage > trueDamage || trueDamage === 0
      ? [{ kind: damageType, damage: damage - trueDamage }]
      : []),
    ...(trueDamage > 0 ? [{ kind: "True" as const, damage: trueDamage }] : []),
  ])
  return partOrder.flatMap((kind): RowPart[] => {
    const same = pieces.filter((piece) => piece.kind === kind)
    if (same.length > 0)
      return [{ kind, damage: same.reduce((sum, piece) => sum + piece.damage, 0) }]
    return parts.some(({ hit, damageType }) => !hit && damageType === kind)
      ? [{ kind, damage: null }]
      : []
  })
}

const hitLine = (event: AttackEvent): RowLine => {
  const parts = hitParts(event)
  return {
    kind: "hit",
    number: null,
    parts,
    critical: strikeCritical(event),
    notes: [
      ...(event.parts.some(({ resisted }) => resisted) ? ["抵抗"] : []),
      ...(strikeHit(event) ? [] : ["落空"]),
      ...(event.elementMultiplier === 1 ? [] : [`屬性 ×${event.elementMultiplier}`]),
      ...(event.targetManaPointsLoss > 0
        ? [`SP −${formatNumber(event.targetManaPointsLoss)}`]
        : []),
    ],
    total: parts.length > 1 ? event.damage : null,
  }
}

const healthLeft = (side: CombatSide, amount: number) =>
  `${{ Player: "HP", Monster: "怪物", Pet: "寵物" }[side]} ${formatNumber(amount)}`

const skillTags = (event: SkillEvent): RowTag[] => {
  const hasNumbers =
    event.heal > 0 ||
    event.manaPointsGain > 0 ||
    event.damage > 0 ||
    event.opponentManaPointsLoss > 0 ||
    event.silenceRounds > 0 ||
    event.cooldownReductions.length > 0
  const how = event.lasting
    ? [plain(event.heal > 0 || event.manaPointsGain > 0 ? "持續回復" : "持續傷害")]
    : event.triggerKind !== null
      ? [plain(triggerTags[event.triggerKind])]
      : event.triggered && !hasNumbers
        ? [plain("觸發")]
        : []
  const isCast = !event.lasting && !event.triggered
  const costs = isCast
    ? [
        ...(event.healthPointsCost > 0 ? [`HP −${formatNumber(event.healthPointsCost)}`] : []),
        ...(event.manaPointsCost > 0 ? [`SP −${formatNumber(event.manaPointsCost)}`] : []),
        ...(event.moneyCost > 0 ? [`金錢 −${formatNumber(event.moneyCost)}`] : []),
      ]
    : []
  return [
    ...how,
    ...(event.layers === null ? [] : [plain(`${formatNumber(event.layers)} 層`)]),
    ...costs.map(plain),
    ...(event.heal > 0 ? [restore(`HP +${formatNumber(event.heal)}`)] : []),
    ...(event.manaPointsGain > 0 ? [restore(`SP +${formatNumber(event.manaPointsGain)}`)] : []),
    ...((event.cooldownRounds ?? 0) > 0 ? [plain(`冷卻 ${event.cooldownRounds}`)] : []),
    ...(event.silenceRounds > 0 ? [plain(`沉默 ${event.silenceRounds} 回合`)] : []),
  ]
}

const sideOf = (snapshot: BattleSnapshot, side: CombatSide): SideSnapshot | null =>
  side === "Player" ? snapshot.player : side === "Monster" ? snapshot.monster : null

const skillRemaining = (event: SkillEvent, snapshot: BattleSnapshot): string | null => {
  if (event.opponentHealthPointsAfter !== null)
    return healthLeft(skillOpponent(event), event.opponentHealthPointsAfter)
  const caster = sideOf(snapshot, event.caster)
  if (event.manaPointsGain > 0 && event.caster === "Player")
    return `SP ${formatNumber(snapshot.player.manaPoints)}`
  return event.heal > 0 && caster !== null ? healthLeft(event.caster, caster.healthPoints) : null
}

const potionTags = ({ healthPoints, manaPoints }: PotionEvent): RowTag[] => [
  ...(healthPoints > 0 ? [restore(`HP +${formatNumber(healthPoints)}`)] : []),
  ...(manaPoints > 0 ? [restore(`SP +${formatNumber(manaPoints)}`)] : []),
]

// 這個事件剛上的狀態裡屬於這一招的，寫出它的效果
const addedEffects = ({ player, monster }: BattleSnapshot, skillId: string): RowLine[] =>
  [...player.statuses, ...monster.statuses]
    .filter((status) => status.added && status.skillId === skillId && status.effects.length > 0)
    .map(({ effects }) => note(effects.join("、")))

// 只減了冷卻、沒有別的結果：寫成那一下底下的一行，不自己一列
const isOnlyReduction = (event: SkillEvent) =>
  event.triggered &&
  event.triggerKind === null &&
  event.cooldownReductions.length > 0 &&
  event.heal === 0 &&
  event.manaPointsGain === 0 &&
  event.damage === 0 &&
  event.opponentManaPointsLoss === 0

const numbered = (lines: readonly RowLine[]): RowLine[] => {
  const hits = lines.filter(({ kind }) => kind === "hit")
  if (hits.length < 2) return [...lines]
  return lines.map((line) =>
    line.kind === "hit" ? { ...line, number: hits.indexOf(line) + 1 } : line,
  )
}

// 同一招可以有兩筆同種的狀態（下一擊、迴避後的必定命中各自一筆），看效果分辨
const isSameStatus = (one: BattleStatus, other: BattleStatus) =>
  one.skillId === other.skillId &&
  one.kind === other.kind &&
  (one.effects.length === 0 || one.effects.some((effect) => other.effects.includes(effect)))

// 這一列播完時的快照；這一列任何一個事件剛上、現在還在的狀態都算剛上的
const snapshotOf = (
  snapshots: readonly BattleSnapshot[],
  events: readonly number[],
  lastEvent: number,
): BattleSnapshot => {
  const last = snapshots[lastEvent]
  const marked = (side: "player" | "monster"): SideSnapshot => {
    const added = events.flatMap((index) =>
      snapshots[index][side].statuses.filter((status) => status.added),
    )
    return {
      ...last[side],
      statuses: last[side].statuses.map((status) => ({
        ...status,
        added: added.some((one) => isSameStatus(one, status)),
      })),
    }
  }
  return { player: marked("player"), monster: marked("monster") }
}

export const simulationRows = (
  {
    events: battle,
    snapshots,
    monster,
  }: Pick<BattleSimulationVo, "events" | "snapshots" | "monster">,
  skillNameOf: (skillId: string) => string,
): SimulationRow[] => {
  const drafts: DraftRow[] = []
  let round: number | null = null
  // 還沒排進任何一列的回合事件
  let waiting: number[] = []
  // 接得住下一下的列：換人出手或換回合就清空
  let open: DraftRow[] = []
  // 最近打出一下的列
  let struck: DraftRow | null = null
  let petName = "寵物"
  let state: StageState = initialStageState

  const targetName = (side: CombatSide) =>
    side === "Player" ? "你" : side === "Monster" ? monster.name : petName

  const start = (
    index: number,
    row: Pick<DraftRow, "side" | "icon" | "name"> & Partial<DraftRow>,
  ): DraftRow => {
    const draft: DraftRow = {
      round,
      tags: [],
      lines: [],
      remaining: null,
      skillId: null,
      attacker: null,
      isOnHitEffect: false,
      triggers: [],
      ...row,
      events: [...waiting, index],
    }
    waiting = []
    drafts.push(draft)
    return draft
  }

  const skillIcon = (side: CombatSide, skillId: string): RowIcon =>
    side === "Player" ? { kind: "skill", skillId } : letter(side === "Monster" ? "技" : "寵")

  const strikeRow = (event: AttackEvent, index: number): DraftRow => {
    const sameSkill = open.filter(
      ({ attacker, skillId }) => attacker === event.attacker && skillId === event.skillId,
    )
    const same = sameSkill.findLast(({ isOnHitEffect }) => !isOnHitEffect) ?? sameSkill.at(-1)
    if (same !== undefined && !event.stunned) {
      same.events.push(...waiting, index)
      waiting = []
      return same
    }
    const row = start(index, {
      side: rowSides[event.attacker],
      icon: letter(event.attacker === "Pet" ? "寵" : "普"),
      name:
        event.attacker === "Player"
          ? "普通攻擊"
          : event.attacker === "Pet"
            ? `${petName}的攻擊`
            : `攻擊${targetName(event.target)}`,
      skillId: event.attacker === "Pet" ? null : event.skillId,
      attacker: event.attacker,
    })
    open = [row]
    return row
  }

  const recordAttack = (event: AttackEvent, index: number) => {
    const row = strikeRow(event, index)
    if (event.stunned) {
      row.lines.push(note("暈眩，沒有出手"))
      return
    }
    row.lines.push(hitLine(event))
    if (event.nextHit && !row.tags.some(({ tone }) => tone === "nextHit"))
      row.tags.push({ text: "下一擊", tone: "nextHit" })
    row.remaining = healthLeft(event.target, event.targetHealthPointsAfter)
    struck = row
  }

  // 減到幾：冷卻的剩餘照前面的事件算
  const reductionLines = (event: SkillEvent): RowLine[] =>
    event.cooldownReductions.map(({ slot, skillId, rounds }) => {
      const before =
        state.skillCooldowns.find((cooldown) => cooldown.slot === slot)?.remainingRounds ?? rounds
      return {
        kind: "trigger",
        skillId: event.skillId,
        skillName: event.skillName,
        text: `${skillNameOf(skillId)} 冷卻 ${before} → ${Math.max(0, before - rounds)}`,
      }
    })

  const recordSkill = (event: SkillEvent, index: number) => {
    const reductions = reductionLines(event)
    if (isOnlyReduction(event) && struck !== null) {
      struck.lines.push(...reductions)
      struck.triggers.push(event.skillId)
      struck.events.push(index)
      return
    }
    const row = start(index, {
      side: rowSides[event.caster],
      icon: skillIcon(event.caster, event.skillId),
      name: event.skillName,
      tags: skillTags(event),
      lines: [
        ...addedEffects(snapshots[index], event.skillId),
        ...(event.damage > 0
          ? [
              {
                kind: "hit" as const,
                number: null,
                parts: [
                  {
                    kind: event.trueDamage ? ("True" as const) : ("Other" as const),
                    damage: event.damage,
                  },
                ],
                critical: event.critical,
                notes: [],
                total: null,
              },
            ]
          : []),
        ...(event.opponentManaPointsLoss > 0
          ? [
              note(
                `${targetName(skillOpponent(event))}失去 ${formatNumber(event.opponentManaPointsLoss)} SP`,
              ),
            ]
          : []),
        ...reductions,
      ],
      remaining: skillRemaining(event, snapshots[index]),
      skillId: event.skillId,
      attacker: event.lasting ? null : event.caster,
      isOnHitEffect: event.triggered && event.triggerKind === null,
    })
    if (row.attacker !== null) {
      // 對手的反應（反射、撐住）不打斷這次出手
      const isReaction = event.triggered || open.some(({ attacker }) => attacker === event.caster)
      open = isReaction ? [...open, row] : [row]
    }
  }

  const record = (event: BattleEvent, index: number) => {
    switch (event.type) {
      case "encounter":
        petName = event.petName ?? petName
        start(index, {
          side: "neutral",
          icon: letter("遇"),
          name: `遇到 ${event.monsterName}（Lv ${event.monsterLevel}）`,
        })
        return
      case "round":
        round = event.round
        open = []
        struck = null
        waiting.push(index)
        return
      case "attack":
        recordAttack(event, index)
        return
      case "skill":
        recordSkill(event, index)
        return
      case "potion":
        start(index, {
          side: "player",
          icon: { kind: "item", itemId: event.itemId },
          name: event.name,
          tags: potionTags(event),
          remaining:
            event.healthPoints > 0
              ? healthLeft("Player", snapshots[index].player.healthPoints)
              : `SP ${formatNumber(snapshots[index].player.manaPoints)}`,
        })
        return
      case "petEnter":
        start(index, { side: "pet", icon: letter("寵"), name: `${event.petName}登場` })
        return
      case "petIdle":
        start(index, {
          side: "pet",
          icon: letter("寵"),
          name: `${event.petName}${event.stunned ? "暈眩" : "沒有動"}`,
        })
        return
      case "petDefeat":
        start(index, { side: "pet", icon: letter("寵"), name: `${event.petName}退場` })
        return
      case "defeat":
        start(index, {
          side: "neutral",
          icon: letter("終"),
          name: event.loser === "Player" ? "你倒下了" : `打倒了 ${monster.name}`,
        })
        return
      case "timeout":
        start(index, {
          side: "neutral",
          icon: letter("終"),
          name: `打滿 ${event.rounds} 回合，不分勝負`,
        })
        return
      case "escape":
        start(index, { side: "neutral", icon: letter("終"), name: "你逃跑了" })
        return
      // 模擬不會有這些
      case "reward":
      case "levelUp":
      case "rest":
      case "interval":
      case "mission":
      case "npc":
        return
    }
  }

  battle.forEach((event, index) => {
    record(event, index)
    state = applyToStage(state, event)
  })

  return drafts.map((draft) => {
    const { round, side, icon, name, tags, remaining, skillId, triggers, events } = draft
    const lastEvent = Math.max(...events)
    return {
      round,
      side,
      icon,
      name,
      tags,
      lines: numbered(draft.lines),
      remaining,
      skillId,
      triggers,
      events,
      lastEvent,
      snapshot: snapshotOf(snapshots, events, lastEvent),
    }
  })
}

const triggersOf = ({ triggers }: SimulationRow, skillId: string) =>
  triggers.filter((triggered) => triggered === skillId).length

export const involvesSkill = (row: SimulationRow, skillId: string) =>
  row.skillId === skillId || triggersOf(row, skillId) > 0

// 這一招用了或觸發了幾次；同一個動作觸發好幾次各算一次
export const countOfSkill = (rows: readonly SimulationRow[], skillId: string) =>
  rows.reduce((count, row) => count + (row.skillId === skillId ? 1 : triggersOf(row, skillId)), 0)

export type RoundGroup = {
  readonly round: number | null
  readonly title: string
  // 回合開始時
  readonly status: string
  readonly rows: readonly SimulationRow[]
}

const statusText = ({ player, monster }: BattleSnapshot) =>
  `HP ${formatNumber(player.healthPoints)}\u3000SP ${formatNumber(player.manaPoints)}\u3000怪物 ${formatNumber(monster.healthPoints)}`

// rows 是要列出來的（可能篩選過），沒有列的回合不出現
export const simulationGroups = (
  { events, entry, snapshots }: Pick<BattleSimulationVo, "events" | "entry" | "snapshots">,
  rows: readonly SimulationRow[],
): RoundGroup[] => {
  const rounds = [...new Set(rows.map(({ round }) => round))]
  return rounds.map((round) => {
    const start = events.findIndex((event) => event.type === "round" && event.round === round)
    return {
      round,
      title: round === null ? "開始" : `第 ${round} 回合`,
      status: statusText(start < 0 ? entry : snapshots[start]),
      rows: rows.filter((row) => row.round === round),
    }
  })
}
