import { describe, expect, test } from "vitest"
import {
  comparedSkillInformation,
  milestoneLevels,
  skillInformation,
  skillInformationWithAdditions,
  skillTypeLabel,
  type InformationSegment,
  type SkillInformation,
} from "./skillInformation"
import type { SkillDetailRow } from "./skillOverview"

const role = (text: string): SkillDetailRow => ({ kind: "Role", text })
const timing = (text: string): SkillDetailRow => ({ kind: "Timing", text })
const trigger = (text: string): SkillDetailRow => ({ kind: "Trigger", text })
const cost = (text: string): SkillDetailRow => ({ kind: "Cost", text })
const cooldown = (text: string): SkillDetailRow => ({ kind: "Cooldown", text })
const effect = (text: string): SkillDetailRow => ({ kind: "Effect", text })

// 重斬：機率、消耗、冷卻與一條出手
const heavyStrike = (points: number, percent: number, rounds = 5) => [
  role("攻擊"),
  trigger("機率 100%"),
  cost(`SP ${points}`),
  effect(`造成 ${percent}% 物理傷害`),
  cooldown(`${rounds} 回合`),
]
const passive = (...effects: string[]) => [trigger("常駐"), ...effects.map(effect)]

// 標記寫成文字好比對：舊值與新值「舊→新」、多出來的「+…+」、整條新增「新：」、拿掉「刪：」
const written = (segments: readonly InformationSegment[]) =>
  segments
    .map(({ kind, text }) => (kind === "old" ? `${text}→` : kind === "added" ? `+${text}+` : text))
    .join("")
const marks = { kept: "", new: "新：", removed: "刪：" }
const effectsIn = (information: SkillInformation) =>
  information.effects.map(({ status, segments }) => marks[status] + written(segments))
const factsIn = (information: SkillInformation) =>
  information.facts.map(({ label, segments }) => `${label} ${written(segments)}`)

// 規格 character-screen「Skill information block」
describe("skillInformation", () => {
  test("ALevelShownAlone", () => {
    const information = skillInformation(heavyStrike(10, 156))

    expect(factsIn(information)).toEqual(["機率 100%", "消耗 SP 10", "冷卻 5 回合"])
    expect(effectsIn(information)).toEqual(["造成 156% 物理傷害"])
  })

  test("APassiveLevelHasNoFirstLine", () => {
    const information = skillInformation(passive("受到的物理傷害 -6%"))

    expect(information.facts).toEqual([])
    expect(effectsIn(information)).toEqual(["受到的物理傷害 -6%"])
  })

  test("TimingIsInTheFirstLine", () => {
    const information = skillInformation([timing("魔法命中後"), ...passive("回復 SP 傷害×1%")])

    expect(factsIn(information)).toEqual(["發動 魔法命中後"])
    expect(effectsIn(information)).toEqual(["回復 SP 傷害×1%"])
  })

  // 不是單純機率的條件整句寫在「發動」
  test.each(["HP 低於 50%", "力量比對手高、機率 40%"])("TriggerCondition_%s", (text) => {
    expect(factsIn(skillInformation([trigger(text)]))).toEqual([`發動 ${text}`])
  })
})

// 規格「Comparing two levels」的例表
describe("comparedSkillInformation", () => {
  test("NumbersInTheFirstLineAndTheEffect", () => {
    const information = comparedSkillInformation(heavyStrike(11, 164), heavyStrike(10, 156))

    expect(factsIn(information)).toEqual(["機率 100%", "消耗 SP 10→11", "冷卻 5 回合"])
    expect(effectsIn(information)).toEqual(["造成 156%→164% 物理傷害"])
  })

  test("CooldownChanges", () => {
    const information = comparedSkillInformation(heavyStrike(12, 172, 4), heavyStrike(11, 164))

    expect(factsIn(information)[2]).toBe("冷卻 5→4 回合")
  })

  test("ANewEffect", () => {
    const information = comparedSkillInformation(
      passive("受到的物理傷害 -8%", "HP 低於 30% 時 受到的物理傷害 -8%"),
      passive("受到的物理傷害 -6%"),
    )

    expect(effectsIn(information)).toEqual([
      "受到的物理傷害 -6%→-8%",
      "新：+HP 低於 30% 時 受到的物理傷害 -8%+",
    ])
  })

  test("ARemovedEffectIsLastWithoutNewOnes", () => {
    const information = comparedSkillInformation(
      passive("造成 5 次 51% 物理傷害（視為普通攻擊）"),
      passive("造成 5 次 48% 物理傷害（視為普通攻擊）", "自己命中 -30%，1 回合"),
    )

    expect(effectsIn(information)).toEqual([
      "造成 5 次 48%→51% 物理傷害（視為普通攻擊）",
      "刪：自己命中 -30%，1 回合",
    ])
  })

  test("TextAddedAtTheEnd", () => {
    const information = comparedSkillInformation(
      passive("回復 SP 傷害×2%（暴擊時 ×2）"),
      passive("回復 SP 傷害×1.75%"),
    )

    expect(effectsIn(information)).toEqual(["回復 SP 傷害×1.75%→2%+（暴擊時 ×2）+"])
  })

  // 有新增時，拿掉的排在第一條新增之前
  test("ARemovedEffectIsBeforeTheFirstNewOne", () => {
    const information = comparedSkillInformation(
      passive("物理傷害 +10%", "無視護甲", "必定命中"),
      passive("物理傷害 +8%", "自己命中 -30%，1 回合"),
    )

    expect(effectsIn(information)).toEqual([
      "物理傷害 +8%→+10%",
      "刪：自己命中 -30%，1 回合",
      "新：+無視護甲+",
      "新：+必定命中+",
    ])
  })

  // 括號插在句子中間，前後的數字各自比較
  test("AParenthesisedNoteInserted", () => {
    const information = comparedSkillInformation(
      passive("造成 90% 物理傷害（必定命中），再造成 200% 物理傷害"),
      passive("造成 80% 物理傷害，再造成 200% 物理傷害"),
    )

    expect(effectsIn(information)).toEqual([
      "造成 80%→90% 物理傷害+（必定命中）+，再造成 200% 物理傷害",
    ])
  })

  // 前一級已有括號，多出來的寫在同一個括號裡
  test("TextAddedInsideTheLastParenthesis", () => {
    const information = comparedSkillInformation(
      passive("造成 100% 物理傷害（必定命中、暴擊率 +10%）"),
      passive("造成 90% 物理傷害（必定命中）"),
    )

    expect(effectsIn(information)).toEqual(["造成 90%→100% 物理傷害（必定命中+、暴擊率 +10%）+"])
  })

  // 同一句的前一級只能配一次
  test("EachEarlierEffectIsPairedOnce", () => {
    const information = comparedSkillInformation(
      passive("物理傷害 +2%", "物理傷害 +3%"),
      passive("物理傷害 +1%"),
    )

    expect(effectsIn(information)).toEqual(["物理傷害 +1%→+2%", "新：+物理傷害 +3%+"])
  })

  test("FirstLinePairsThatAreNewOrReworded", () => {
    const information = comparedSkillInformation(
      [trigger("HP 低於 50%"), cost("SP 5"), effect("必定命中")],
      [trigger("HP 比對手低"), effect("必定命中")],
    )

    expect(factsIn(information)).toEqual(["發動 +HP 低於 50%+", "消耗 +SP 5+"])
  })
})

// 規格「Marking only what a level adds」
describe("skillInformationWithAdditions", () => {
  test("OnlyMarksWhatIsAdded", () => {
    const information = skillInformationWithAdditions(
      passive("受到的物理傷害 -8%", "HP 低於 30% 時 受到的物理傷害 -8%"),
      passive("受到的物理傷害 -6%", "自己命中 -30%，1 回合"),
    )

    expect(effectsIn(information)).toEqual([
      "受到的物理傷害 -8%",
      "新：+HP 低於 30% 時 受到的物理傷害 -8%+",
    ])
  })
})

// 規格「Job detail」：等級條上比較大的點
describe("milestoneLevels", () => {
  const level = (number: number, ...effects: string[]) => ({
    level: number,
    rows: passive(...effects),
  })

  test("OnlyTheLevelWithANewEffect", () => {
    const levels = [1, 2, 3, 4].map((number) => level(number, `受到的物理傷害 -${number}%`))

    expect(milestoneLevels([...levels, level(5, "受到的物理傷害 -8%", "必定命中")])).toEqual([5])
  })

  test("AddedTextAndRemovedEffectsCount", () => {
    expect(
      milestoneLevels([
        level(1, "物理傷害 +1%", "自己命中 -30%"),
        level(2, "物理傷害 +2%（必定命中）", "自己命中 -30%"),
        level(3, "物理傷害 +3%（必定命中）"),
      ]),
    ).toEqual([2, 3])
  })
})

// 規格「The tag carries the role」
test.each([
  ["Active", [role("攻擊")], "主動・攻擊"],
  ["Active", [role("輔助")], "主動・輔助"],
  ["Passive", [], "被動"],
] as const)("skillTypeLabel_%s", (slotType, rows, label) => {
  expect(skillTypeLabel(slotType, rows)).toBe(label)
})
