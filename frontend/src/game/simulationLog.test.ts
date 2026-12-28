import { describe, expect, test } from "vitest"
import { attack, encounter, heroSkill } from "../ui/adventure/testing"
import { makeSide, makeSimulation, makeStatus, round } from "../test/simulation"
import type { BattleEvent, StrikePart } from "./battleEvents"
import {
  countOfSkill,
  involvesSkill,
  simulationGroups,
  simulationRows,
  type SimulationRow,
} from "./simulationLog"

const names: Record<string, string> = { "skill-1": "元素斬", "skill-2": "元素汲取" }
const skillNameOf = (skillId: string) => names[skillId] ?? skillId

const rowsOf = (...args: Parameters<typeof makeSimulation>) =>
  simulationRows(makeSimulation(...args), skillNameOf)

// 遭遇之後的列
const rowsAfterEncounter = (...events: BattleEvent[]) => rowsOf(events).slice(1)

const part = (overrides: Partial<StrikePart> = {}): StrikePart => ({
  kind: "Physical",
  damageType: "Physical",
  hit: true,
  critical: false,
  resisted: false,
  damage: 74,
  trueDamage: 0,
  ...overrides,
})

const intent = (overrides = {}) =>
  heroSkill({
    skillId: "skill-9",
    skillName: "劍意",
    triggered: true,
    manaPointsCost: 0,
    ...overrides,
  })

const summary = ({ name, side, icon, tags, lines, remaining }: SimulationRow) => ({
  name,
  side,
  icon,
  tags: tags.map(({ text }) => text),
  lines,
  remaining,
})

describe("紀錄的列", () => {
  test("SimulationRows_TheFirstRow_NamesTheMonsterWithItsLevel", () => {
    const [first] = rowsOf([])

    expect(first).toMatchObject({ name: "遇到 史萊姆（Lv 14）", side: "neutral", round: null })
    expect(first.icon).toEqual({ kind: "letter", text: "遇" })
  })

  test("SimulationRows_ASkillAndItsHits_AreOneRow", () => {
    const hit = { skillId: "skill-1", nextHit: true }

    const rows = rowsAfterEncounter(
      round(1),
      heroSkill({ skillName: "元素斬", manaPointsCost: 28, slot: 1, cooldownRounds: 4 }),
      attack({
        ...hit,
        damage: 100,
        parts: [
          part({ damage: 60, trueDamage: 20, critical: true }),
          part({ kind: "Magic", damageType: "Magic", damage: 40, resisted: true }),
        ],
        elementMultiplier: 1.2,
        targetHealthPointsAfter: 40,
      }),
      attack({
        ...hit,
        damage: 0,
        parts: [part({ hit: false, damage: 0 })],
        targetHealthPointsAfter: 40,
      }),
    )

    expect(rows).toHaveLength(1)
    expect(summary(rows[0])).toEqual({
      name: "元素斬",
      side: "player",
      icon: { kind: "skill", skillId: "skill-1" },
      tags: ["SP −28", "冷卻 4", "下一擊"],
      lines: [
        {
          kind: "hit",
          number: 1,
          parts: [
            { kind: "Physical", damage: 40 },
            { kind: "Magic", damage: 40 },
            { kind: "True", damage: 20 },
          ],
          critical: true,
          notes: ["抵抗", "屬性 ×1.2"],
          total: 100,
        },
        { kind: "hit", number: 2, parts: [], critical: false, notes: ["落空"], total: null },
      ],
      remaining: "怪物 40",
    })
  })

  test("SimulationRows_ACooldownReduction_IsALineRightUnderItsHit", () => {
    const cooldown = { slot: 1, skillId: "skill-1", remainingRounds: 2, totalRounds: 4 }

    const rows = rowsAfterEncounter(
      round(1, { skillCooldowns: [cooldown] }),
      attack(),
      intent({ cooldownReductions: [{ slot: 1, skillId: "skill-1", rounds: 1 }] }),
      attack({ atSeconds: 1.25 }),
      intent({ cooldownReductions: [{ slot: 1, skillId: "skill-1", rounds: 1 }] }),
    )

    expect(rows).toHaveLength(1)
    expect(rows[0].name).toBe("普通攻擊")
    expect(rows[0].lines.map((line) => (line.kind === "trigger" ? line.text : line.kind))).toEqual([
      "hit",
      "元素斬 冷卻 2 → 1",
      "hit",
      "元素斬 冷卻 1 → 0",
    ])
  })

  // 連打中間插進別的事件：各下仍在同一列，插進來的排在它後面
  test("SimulationRows_AReactionBetweenTwoHits_FollowsTheAction", () => {
    const rows = rowsAfterEncounter(
      round(1),
      attack(),
      heroSkill({
        caster: "Monster",
        opponent: "Player",
        skillId: "skill-60",
        skillName: "荊棘",
        triggered: true,
        triggerKind: "Reflected",
        damage: 9,
        opponentHealthPointsAfter: 591,
        manaPointsCost: 0,
      }),
      attack({ atSeconds: 1.25 }),
    )

    expect(rows.map(({ name }) => name)).toEqual(["普通攻擊", "荊棘"])
    expect(rows[0].lines).toHaveLength(2)
    expect(summary(rows[1])).toMatchObject({
      side: "monster",
      icon: { kind: "letter", text: "技" },
      tags: ["反射"],
      remaining: "HP 591",
    })
  })

  // 插進來的那一列對應它自己那一刻，不是整次出手打完
  test("SimulationRows_AReactionBetweenTwoHits_HasTheSnapshotOfItsOwnMoment", () => {
    const thorns = heroSkill({
      caster: "Monster",
      opponent: "Player",
      skillId: "skill-60",
      triggered: true,
      triggerKind: "Reflected",
      damage: 9,
    })
    const rows = rowsOf([
      [attack(), { monster: { healthPoints: 80 } }],
      [thorns, { player: { healthPoints: 591 } }],
      [attack({ atSeconds: 1.1 }), { monster: { healthPoints: 40 } }],
      [{ ...thorns, atSeconds: 1.1 }, { player: { healthPoints: 582 } }],
    ])

    expect(rows.map(({ lastEvent }) => lastEvent)).toEqual([0, 3, 2, 4])
    expect(
      rows.map(({ snapshot }) => [snapshot.player.healthPoints, snapshot.monster.healthPoints]),
    ).toEqual([
      [600, 120],
      [591, 40],
      [591, 80],
      [582, 40],
    ])
  })

  // 第一下命中後，同一招的效果另外記一筆觸發：後面幾下仍屬於這次出手
  test("SimulationRows_AnOnHitEffectOfTheSkill_DoesNotTakeTheLaterHits", () => {
    const rows = rowsAfterEncounter(
      round(1),
      heroSkill({ skillId: "skill-1", skillName: "十字斬" }),
      attack({ skillId: "skill-1" }),
      heroSkill({ skillId: "skill-1", skillName: "十字斬", triggered: true, manaPointsCost: 0 }),
      attack({ skillId: "skill-1", atSeconds: 1.1 }),
      attack({ skillId: "skill-1", atSeconds: 1.2 }),
    )

    expect(rows.map(({ name, tags }) => [name, tags.map(({ text }) => text).at(0)])).toEqual([
      ["十字斬", "SP −8"],
      ["十字斬", "觸發"],
    ])
    expect(
      rows.map(({ lines }) => lines.map((line) => line.kind === "hit" && line.number)),
    ).toEqual([[1, 2, 3], []])
  })

  test("SimulationRows_AFollowUp_IsItsOwnRowWithItsHits", () => {
    const rows = rowsAfterEncounter(
      round(1),
      attack(),
      heroSkill({
        skillId: "skill-3",
        skillName: "追風",
        triggered: true,
        triggerKind: "FollowUp",
      }),
      attack({ skillId: "skill-3", damage: 20 }),
      attack({ atSeconds: 1.25 }),
    )

    expect(rows.map(({ name, lines }) => [name, lines.length])).toEqual([
      ["普通攻擊", 2],
      ["追風", 1],
    ])
    expect(rows[1].tags.map(({ text }) => text)).toEqual(["追擊"])
  })

  test("SimulationRows_RestoringSkillPoints_ShowsTheSkillPointsLeftAndWhatItAdded", () => {
    const [, row] = rowsOf([
      [
        heroSkill({
          skillId: "skill-2",
          skillName: "元素汲取",
          manaPointsCost: 0,
          manaPointsGain: 77,
        }),
        {
          player: {
            manaPoints: 95,
            statuses: [
              makeStatus({
                skillId: "skill-2",
                kind: "buff",
                added: true,
                effects: ["下一擊傷害 +30%", "必定暴擊"],
              }),
            ],
          },
        },
      ],
    ])

    expect(row.tags).toEqual([{ text: "SP +77", tone: "restore" }])
    expect(row.lines).toEqual([{ kind: "note", text: "下一擊傷害 +30%、必定暴擊" }])
    expect(row.remaining).toBe("SP 95")
  })

  test("SimulationRows_CostsInHealthPointsAndMoney_AreTags", () => {
    const [row] = rowsAfterEncounter(heroSkill({ healthPointsCost: 30, moneyCost: 1500 }))

    expect(row.tags.map(({ text }) => text)).toEqual(["HP −30", "SP −8", "金錢 −1,500"])
  })

  test.each<[string, BattleEvent, Partial<ReturnType<typeof summary>>]>([
    [
      "喝藥",
      {
        type: "potion",
        atSeconds: 1,
        itemId: "item-1",
        name: "50HP回復劑",
        healthPoints: 50,
        manaPoints: 0,
        remaining: 3,
      },
      {
        name: "50HP回復劑",
        side: "player",
        icon: { kind: "item", itemId: "item-1" },
        tags: ["HP +50"],
        remaining: "HP 600",
      },
    ],
    [
      "持續傷害",
      heroSkill({
        lasting: true,
        trueDamage: true,
        damage: 12,
        layers: 3,
        critical: true,
        opponentHealthPointsAfter: 88,
        manaPointsCost: 0,
      }),
      {
        tags: ["持續傷害", "3 層"],
        lines: [
          {
            kind: "hit",
            number: null,
            parts: [{ kind: "True", damage: 12 }],
            critical: true,
            notes: [],
            total: null,
          },
        ],
        remaining: "怪物 88",
      },
    ],
    ["持續回復", heroSkill({ lasting: true, heal: 5 }), { tags: ["持續回復", "HP +5"] }],
    ["撐住", intent({ triggerKind: "Endured" }), { tags: ["撐住"] }],
    ["斬殺", intent({ triggerKind: "Executed", damage: 9 }), { tags: ["斬殺"] }],
    ["救援", intent({ triggerKind: "Rescued", heal: 9 }), { tags: ["救援", "HP +9"] }],
    ["放大", intent({ triggerKind: "Amplified" }), { tags: ["放大"] }],
    ["延遲落下", intent({ triggerKind: "Delayed" }), { tags: ["延遲落下"] }],
    ["寵物回場", intent({ triggerKind: "PetRevived" }), { tags: ["回場"] }],
    ["沒有數字的觸發", intent(), { name: "劍意", tags: ["觸發"] }],
    [
      "沉默",
      heroSkill({ silenceRounds: 2, opponent: "Monster", manaPointsCost: 0 }),
      { tags: ["沉默 2 回合"] },
    ],
    [
      "削減 SP",
      heroSkill({ caster: "Monster", opponentManaPointsLoss: 14 }),
      { lines: [{ kind: "note", text: "你失去 14 SP" }] },
    ],
    [
      "暈眩",
      attack({ attacker: "Monster", stunned: true, parts: [], damage: 0 }),
      { name: "攻擊你", side: "monster", lines: [{ kind: "note", text: "暈眩，沒有出手" }] },
    ],
    [
      "寵物登場",
      { type: "petEnter", atSeconds: 1, petName: "小黏", healthPoints: 50, maxHealthPoints: 50 },
      { name: "小黏登場", side: "pet", icon: { kind: "letter", text: "寵" } },
    ],
    [
      "寵物不動",
      { type: "petIdle", atSeconds: 1, petName: "小黏", stunned: false },
      { name: "小黏沒有動" },
    ],
    [
      "寵物暈眩",
      { type: "petIdle", atSeconds: 1, petName: "小黏", stunned: true },
      { name: "小黏暈眩" },
    ],
    [
      "寵物退場",
      { type: "petDefeat", atSeconds: 1, petName: "小黏" },
      { name: "小黏退場", side: "pet" },
    ],
    [
      "逃跑",
      { type: "escape", atSeconds: 1 },
      { name: "你逃跑了", side: "neutral", icon: { kind: "letter", text: "終" } },
    ],
    ["打倒", { type: "defeat", atSeconds: 1, loser: "Monster" }, { name: "打倒了 史萊姆" }],
    ["倒下", { type: "defeat", atSeconds: 1, loser: "Player" }, { name: "你倒下了" }],
    [
      "打滿回合",
      { type: "timeout", atSeconds: 1, rounds: 40, damageDealt: 9 },
      { name: "打滿 40 回合，不分勝負" },
    ],
  ])("SimulationRows_OtherEvents_HaveARowOfTheirOwn: %s", (_, event, expected) => {
    const rows = rowsAfterEncounter(event)

    expect(rows).toHaveLength(1)
    expect(summary(rows[0])).toMatchObject(expected)
  })

  test("SimulationRows_ThePet_IsNamedInItsRows", () => {
    const simulation = makeSimulation([
      attack({ attacker: "Pet", target: "Monster" }),
      attack({ attacker: "Monster", target: "Pet", targetHealthPointsAfter: 31 }),
    ])
    const [, pet, monster] = simulationRows(
      { ...simulation, events: [encounter({ petName: "小黏" }), ...simulation.events.slice(1)] },
      skillNameOf,
    )

    expect(pet.name).toBe("小黏的攻擊")
    expect(monster.name).toBe("攻擊小黏")
    expect(monster.remaining).toBe("寵物 31")
  })

  // 每一列對應的快照：這個動作任何一個事件剛上的狀態都算剛上的
  test("SimulationRows_TheSnapshot_IsTheOneAfterTheAction", () => {
    const lowered = makeStatus({ added: true })
    const rows = rowsOf([
      [heroSkill(), { monster: { statuses: [lowered] } }],
      [
        attack({ skillId: "skill-1" }),
        { monster: { healthPoints: 46, statuses: [{ ...lowered, added: false }] } },
      ],
      [attack({ attacker: "Monster" }), { player: { healthPoints: 580 } }],
    ])

    expect(rows[1].snapshot.monster).toEqual(
      makeSide({ healthPoints: 46, maxHealthPoints: 120, statuses: [lowered] }),
    )
    expect(rows[2].snapshot.monster.statuses).toEqual([{ ...lowered, added: false }])
    expect(rows[2].snapshot.player.healthPoints).toBe(580)
  })
})

describe("回合與篩選", () => {
  test("SimulationGroups_GroupByRound_WithTheValuesAtItsStart", () => {
    const simulation = makeSimulation([
      round(1),
      [attack(), { monster: { healthPoints: 46 } }],
      [round(2), { player: { healthPoints: 550, manaPoints: 90 } }],
      attack(),
    ])
    const rows = simulationRows(simulation, skillNameOf)

    const groups = simulationGroups(simulation, rows)

    expect(groups.map(({ title, status }) => [title, status])).toEqual([
      ["開始", "HP 600　SP 106　怪物 120"],
      ["第 1 回合", "HP 600　SP 106　怪物 120"],
      ["第 2 回合", "HP 550　SP 90　怪物 46"],
    ])
    expect(groups.map((group) => group.rows.length)).toEqual([1, 1, 1])
  })

  // 規格 Filtering by a passive skill
  test("InvolvesSkill_FilteringByAPassiveSkill", () => {
    const reduction = { cooldownReductions: [{ slot: 1, skillId: "skill-1", rounds: 1 }] }
    const cooling = {
      skillCooldowns: [{ slot: 1, skillId: "skill-1", remainingRounds: 4, totalRounds: 4 }],
    }
    const rows = rowsOf([
      ...[1, 2, 3].flatMap((number) => [
        round(number, cooling),
        attack(),
        intent(reduction),
        attack({ attacker: "Monster" as const }),
      ]),
    ])

    expect(rows.filter((row) => involvesSkill(row, "skill-9"))).toHaveLength(3)
    expect(countOfSkill(rows, "skill-9")).toBe(3)
    expect(rows.filter((row) => involvesSkill(row, "skill-2"))).toHaveLength(0)
    expect(countOfSkill(rows, "skill-2")).toBe(0)
  })

  // 一次觸發同時減兩招的冷卻：兩行，次數算一次
  test("CountOfSkill_ATriggerThatReducesTwoSkills_CountsOnce", () => {
    const rows = rowsOf([
      round(1),
      attack(),
      intent({
        cooldownReductions: [
          { slot: 1, skillId: "skill-1", rounds: 1 },
          { slot: 2, skillId: "skill-2", rounds: 1 },
        ],
      }),
    ])

    expect(rows[1].lines).toHaveLength(3)
    expect(countOfSkill(rows, "skill-9")).toBe(1)
  })

  // 一次連打觸發兩次：列只有一列，次數算兩次
  test("CountOfSkill_CountsEveryTrigger", () => {
    const reduction = { cooldownReductions: [{ slot: 1, skillId: "skill-1", rounds: 1 }] }
    const cooling = {
      skillCooldowns: [{ slot: 1, skillId: "skill-1", remainingRounds: 4, totalRounds: 4 }],
    }
    const rows = rowsOf([
      round(1, cooling),
      attack(),
      intent(reduction),
      attack(),
      intent(reduction),
    ])

    expect(rows.filter((row) => involvesSkill(row, "skill-9"))).toHaveLength(1)
    expect(countOfSkill(rows, "skill-9")).toBe(2)
  })
})
