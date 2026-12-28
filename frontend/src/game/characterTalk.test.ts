import { expect, test } from "vitest"
import { learnFailureTalk, skillTalk } from "./characterTalk"
import { comparedSkillInformation, skillInformation } from "./skillInformation"
import type { LearnableSkill, SkillDetailRow } from "./skillOverview"

const effect = (text: string): SkillDetailRow[] => [{ kind: "Effect", text }]
const nextLevel = {
  level: 5,
  money: 180_000,
  rows: effect("造成 125% 物理傷害"),
  canLearn: true,
  enoughMoney: true,
}
const unmet = { skillId: "skill-2", name: "重斬", level: 5, met: false }

const skill = (overrides: Partial<LearnableSkill> = {}): LearnableSkill => ({
  id: "skill-1",
  name: "十字斬",
  slotType: "Active",
  timing: "BeforeAttack",
  description: "",
  icon: "skill-1",
  level: 4,
  maxLevel: 10,
  rows: effect("造成 120% 物理傷害"),
  prerequisite: null,
  next: nextLevel,
  mastery: false,
  ...overrides,
})

const short = { ...nextLevel, canLearn: false, enoughMoney: false }
const blocked = { ...nextLevel, canLearn: false }
const maximum = skill({ level: 10, next: null })
const unlearned = skill({ level: 0, rows: null, next: { ...nextLevel, level: 1 } })
const mastery = skill({ level: 1, maxLevel: 1, next: null, mastery: true })

const upgrade = { label: "升級", amount: 180_000, disabled: false }
const learn = { label: "學習", amount: 180_000, disabled: false }

// 規格 character-screen「Skill card」的表
test.each([
  ["可升級", skill(), { from: "Lv 4", to: "Lv 5" }, "再多練練，\n這招還能更強。", upgrade],
  ["沒學過", unlearned, { from: null, to: "Lv 1" }, "這一招，\n我想學起來。", learn],
  [
    "前置未達",
    skill({ prerequisite: unmet, next: blocked }),
    { from: "Lv 4", to: "Lv 5" },
    "我得先把重斬\n練到 Lv 5。",
    { ...upgrade, disabled: true },
  ],
  [
    "錢不夠",
    skill({ next: short }),
    { from: "Lv 4", to: "Lv 5" },
    "錢不夠了，\n我得再存一些。",
    { ...upgrade, disabled: true },
  ],
  ["滿級", maximum, { from: null, to: "Lv 10" }, "這一招，\n我已經練到頂了。", null],
  ["奧義", mastery, null, "這是我練到最後，\n才領悟的一招。", null],
])("skillTalk_%s", (_, shown, heading, line, action) => {
  const talk = skillTalk(shown)

  expect(talk.card.heading).toEqual(heading)
  expect(talk.line).toBe(line)
  expect(talk.action).toEqual(action)
  expect(talk.closeLabel).toBe("取消")
  expect(talk.result).toBeUndefined()
})

test("skillTalk_ComparesTheNextLevelOnlyWhenTheSkillIsLearned", () => {
  expect(skillTalk(skill()).card.information).toEqual(
    comparedSkillInformation(nextLevel.rows, effect("造成 120% 物理傷害")),
  )
  expect(skillTalk(unlearned).card.information).toEqual(skillInformation(nextLevel.rows))
  expect(skillTalk(maximum).card.information).toEqual(
    skillInformation(effect("造成 120% 物理傷害")),
  )
})

// 規格「Prerequisite not met」「Prerequisite and money both missing」
test("skillTalk_PrerequisiteAndMoneyBothMissing_SpeaksOfThePrerequisite", () => {
  const talk = skillTalk(skill({ prerequisite: unmet, next: short }))

  expect(talk.line).toBe("我得先把重斬\n練到 Lv 5。")
  expect(talk.card.prerequisite).toEqual({ name: "重斬", value: "Lv 5" })
})

test("skillTalk_PrerequisiteMet_DoesNotListIt", () => {
  expect(skillTalk(skill({ prerequisite: { ...unmet, met: true } })).card.prerequisite).toBeNull()
})

// 規格「Learning from the skills page」的表
test.each([
  ["還能升", skill(), "手感更好了，\n要繼續練嗎？", upgrade],
  [
    "前置未達",
    skill({ prerequisite: unmet, next: blocked }),
    "我得先把重斬\n練到 Lv 5。",
    { ...upgrade, disabled: true },
  ],
  ["錢不夠", skill({ next: short }), "錢不夠了，\n我得再存一些。", { ...upgrade, disabled: true }],
  ["滿級", maximum, "這一招，\n我已經練到頂了。", null],
])("skillTalk_AfterAnUpgrade_%s", (_, shown, line, action) => {
  const talk = skillTalk(shown, "upgraded")

  expect(talk.result).toEqual({ kind: "success", text: `升到 Lv ${shown.level}` })
  expect(talk.line).toBe(line)
  expect(talk.action).toEqual(action)
  expect(talk.closeLabel).toBe("好了")
})

test("skillTalk_AfterLearning_NamesTheSkill", () => {
  expect(skillTalk(skill({ level: 1 }), "learned").result?.text).toBe("學會了十字斬")
})

// 取第一個認得的原因，沒有就是連線失敗
test.each([
  [null, "連線失敗"],
  [[], "連線失敗"],
  [["SOMETHING_NEW"], "連線失敗"],
  [["NOT_ENOUGH_MONEY"], "金錢不足"],
  [["SOMETHING_NEW", "PREREQUISITE"], "前置技能：重斬 Lv 5"],
  [["MAX_LEVEL"], "已達最高等級"],
  [["WRONG_JOB"], "不是這個職業的技能"],
])("learnFailureTalk_%j_Says%s", (reasons, text) => {
  expect(learnFailureTalk(reasons, skill({ prerequisite: unmet }))).toEqual({
    result: { kind: "failure", text },
    line: "剛才沒能集中精神……\n我等一下再試試。",
  })
})
