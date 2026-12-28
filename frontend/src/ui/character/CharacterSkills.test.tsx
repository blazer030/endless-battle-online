import { screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import manifestJson from "../../assets/content-manifest.json"
import skillPlaceholder from "../../assets/placeholders/skills.svg"
import type { CharacterVo } from "../../game/character"
import type { LearnableSkill, SkillDetailRow, SkillJob } from "../../game/skillOverview"
import { makeCharacter } from "../../test/fixtures"
import { pressBack } from "../../test/deviceBack"
import { allShown, click, pressBackground, shown, wait } from "../../test/talkScreen"
import {
  isTalking,
  jobRow,
  mainPortrait,
  never,
  openSkill,
  openSkills,
  options,
  page,
  press,
  renderCharacter,
  scroller,
  scrollTo,
  shownText,
  skillRow,
  spoken,
  talkCard,
  wallet,
} from "./characterScreenTesting"
import {
  createCharacterApi,
  learnableSkill,
  overviewWith,
  sorcererJob,
  warrior,
  warriorJob,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 character-screen「Rows of a job」的三招
const effect = (role: string, text: string): SkillDetailRow[] => [
  { kind: "Role", text: role },
  { kind: "Effect", text },
]
const cross = (level: number, overrides: Partial<LearnableSkill> = {}) =>
  learnableSkill({
    id: "skill-31",
    name: "十字斬",
    level,
    rows: effect("攻擊", `造成 ${100 + level * 5}% 物理傷害`),
    next: {
      level: level + 1,
      money: 180_000,
      rows: effect("攻擊", `造成 ${105 + level * 5}% 物理傷害`),
      canLearn: true,
      enoughMoney: true,
    },
    ...overrides,
  })
const warCry = learnableSkill({
  id: "skill-32",
  name: "戰吼",
  level: 9,
  rows: effect("輔助", "自己物理傷害 +9%"),
  next: {
    level: 10,
    money: 1_800_000,
    rows: effect("輔助", "自己物理傷害 +10%"),
    canLearn: false,
    enoughMoney: false,
  },
})
const ironCut = (met: boolean, overrides: Partial<LearnableSkill> = {}) =>
  learnableSkill({
    id: "skill-33",
    name: "斬鐵",
    slotType: "Passive",
    description: "",
    level: 0,
    rows: null,
    prerequisite: { skillId: "skill-31", name: "十字斬", level: 5, met },
    next: {
      level: 1,
      money: 5_000,
      rows: [{ kind: "Effect", text: "無視護甲 2%" }],
      canLearn: met,
      enoughMoney: true,
    },
    ...overrides,
  })
const topped = learnableSkill({
  id: "skill-34",
  name: "鐵壁",
  slotType: "Passive",
  level: 10,
  rows: [{ kind: "Effect", text: "受到的物理傷害 -8%" }],
  next: null,
})
const mastery = learnableSkill({
  id: "skill-601",
  icon: null,
  name: "不屈",
  slotType: "Passive",
  level: 1,
  maxLevel: 1,
  rows: [{ kind: "Effect", text: "物理傷害 +15%" }],
  next: null,
  mastery: true,
})

const swordsman = (skills: LearnableSkill[]) =>
  warriorJob({ jobId: "job-10", jobName: "劍士", tier: 2, skills })

const apiWith = (jobs: SkillJob[], money = 186_500) =>
  createCharacterApi({
    getMyCharacter: vi
      .fn()
      .mockResolvedValue({ ...warrior, jobId: "job-10", jobName: "劍士", money }),
    getSkills: vi.fn().mockResolvedValue(overviewWith(jobs)),
  })
const openWith = (skills: LearnableSkill[], money?: number) =>
  openSkills(apiWith([swordsman(skills)], money))

const rowTexts = () =>
  within(page("技能"))
    .getAllByRole("listitem")
    .map((item) => item.textContent)

// ── 技能列 ──

test("Rows_ReadThePrerequisiteAndTheCost", async () => {
  await openWith([ironCut(false), warCry])

  expect(skillRow("斬鐵")).toHaveAccessibleDescription(/未習得.*需要.*十字斬.*Lv 5.*5,000 金錢$/)
  expect(skillRow("戰吼")).toHaveAccessibleDescription(/1,800,000 金錢（不足）$/)
})

// 規格「Rows of a job」「A skill without a description」
test("Rows_ShowTypeLevelPrerequisiteAndCost", async () => {
  await openWith([cross(4), warCry, ironCut(false)])

  const [first, second, third] = rowTexts()
  expect(first).toMatch(/^十字斬主動・攻擊Lv 4 \/ 10.*180,000 金錢$/)
  expect(second).toMatch(/^戰吼主動・輔助Lv 9 \/ 10.*1,800,000 金錢（不足）$/)
  expect(third).toBe("斬鐵被動未習得（說明待補）需要十字斬Lv 5（未達到）5,000 金錢")
})

// 規格「A skill at its maximum level」「Mastery row」
test("Rows_MaximumAndMasteryHaveNoCost", async () => {
  await openWith([topped, mastery])

  const [maximum, last] = rowTexts()
  expect(maximum).toContain("Lv 10 / 10")
  expect(last).toContain("奧義")
  expect(last).not.toContain("Lv")
  expect(screen.queryAllByTestId("skill-cost")).toEqual([])
  expect(shownText("二階・已學 1 / 1 招")).toHaveLength(1)
})

// 規格「A skill without an image」：先從清單拿掉，測完放回
test("Rows_SkillWithoutAnImage_ShowsThePlaceholder", async () => {
  const assets: Record<string, unknown> = manifestJson.assets
  const key = "skills/skill-601"
  const removed = assets[key]
  delete assets[key]
  try {
    await openWith([mastery])

    expect(skillRow("不屈").querySelector(`img[data-asset="${key}"]`)).toHaveAttribute(
      "src",
      skillPlaceholder,
    )
  } finally {
    if (removed !== undefined) assets[key] = removed
  }
})

// ── 職業列與職業清單 ──

const learned = (count: number, prefix: string) =>
  Array.from({ length: count }, (_, index) =>
    learnableSkill({ id: `${prefix}-${index}`, name: `${prefix}${index}`, level: 1 }),
  )
const threeJobs = () => [
  swordsman([cross(4), warCry, ironCut(false)]),
  warriorJob({ current: false, skills: learned(2, "戰技") }),
  sorcererJob(),
]

// 規格「Job row of the current job」
test("JobRow_CurrentJob", async () => {
  await openSkills(apiWith(threeJobs()))

  expect(jobRow("劍士")).toHaveTextContent("劍士現職二階・已學 2 / 3 招")
  expect(screen.queryByText(/技能點|熟練度/, { selector: "[role=tabpanel] *" })).toBeNull()
})

const jobNames = () =>
  within(shown("list", "職業"))
    .getAllByRole("button")
    .map((row) => row.getAttribute("aria-label"))

// 規格「Job list entries」
test("JobList_PinsTheCurrentJobAndOpensOnATierWithJobs", async () => {
  await openSkills(apiWith(threeJobs()))

  await press(jobRow("劍士"))

  const list = within(shown("region", "職業清單"))
  expect(list.getByRole("button", { name: /^劍士 現職/ })).toHaveAttribute("aria-pressed", "true")
  expect(jobNames()).toEqual(["戰士", "術士"])
  expect(list.getByRole("button", { name: "戰士" })).toHaveTextContent("一階・已學 2 招")
  expect(shown("tab", "一階")).toHaveAttribute("aria-selected", "true")
  for (const tier of ["二階", "三階", "四階", "五階"]) expect(shown("tab", tier)).toBeDisabled()
  expect(wallet()).toBe("186,500")
})

// 規格「Choosing a previous job」：面板回到打開前的高度、內容從頂端開始
test("JobList_ChoosingAJobShowsItsSkillsFromTheTop", async () => {
  await openSkills(apiWith(threeJobs()))
  scrollTo(250)
  await press(jobRow("劍士"))

  await press(jobRow("術士"))

  expect(allShown("region", { name: "職業清單" })).toEqual([])
  expect(jobRow("術士")).toBeInTheDocument()
  expect(rowTexts()).toHaveLength(1)
  expect(rowTexts()[0]).toContain("魔力增幅")
  expect(scroller().scrollTop).toBe(212)
})

// 規格「The list opens on the shown job's tier」
test("JobList_OpensOnTheShownJobsTier", async () => {
  await openSkills(
    apiWith([warriorJob(), sorcererJob(), { ...swordsman(learned(1, "劍技")), current: false }]),
  )
  await press(jobRow("戰士"))
  await press(shown("tab", "二階"))
  await press(jobRow("劍士"))

  await press(jobRow("劍士"))

  expect(shown("tab", "二階")).toHaveAttribute("aria-selected", "true")
  expect(jobRow("劍士")).toHaveAttribute("aria-pressed", "true")
})

// 規格「Back from the job list」「Back key on the job list」
test.each([
  ["技能", () => click("技能")],
  ["裝置返回鍵", () => Promise.resolve(void pressBack())],
])("JobList_Back（%s）", async (_, back) => {
  const { onBack } = await openSkills(apiWith(threeJobs()))
  scrollTo(250)
  await press(jobRow("劍士"))

  await back()

  expect(scroller().scrollTop).toBe(212)

  expect(allShown("region", { name: "職業清單" })).toEqual([])
  expect(jobRow("劍士")).toBeInTheDocument()
  expect(shown("button", "城鎮")).toBeInTheDocument()
  expect(onBack).not.toHaveBeenCalled()
})

// 規格「Only the current job」
test("JobRow_OnlyTheCurrentJob_CannotBePressed", async () => {
  await openWith([cross(4)])

  expect(shownText("二階・已學 1 / 1 招")).toHaveLength(1)
  expect(allShown("button", { name: /^劍士/ })).toEqual([])
})

// ── 技能卡 ──

const cardHeading = () => within(talkCard()).queryByRole("heading", { level: 3 })?.textContent

// 規格「A skill that can be upgraded」「A skill card over the skills page」
test("Card_Upgradable", async () => {
  await openWith([cross(4)])

  await openSkill("十字斬")

  expect(cardHeading()).toBe("Lv 4→Lv 5")
  expect(talkCard()).toHaveTextContent("造成 120% → 125% 物理傷害")
  expect(spoken()).toBe("再多練練，\n這招還能更強。")
  expect(options()).toEqual(["升級180,000", "取消"])
  expect(mainPortrait()).not.toBeVisible()
})

// 說話的是現職、依性別的立繪，名牌是角色名
test("Card_SpokenByTheCharacter", async () => {
  await openWith([cross(4)])

  await openSkill("十字斬")

  const speaker = document.querySelector(".group\\/talk .portrait-figure img")
  expect(speaker).toHaveAttribute("data-asset", "portraits/job-10-male")
  expect(
    within(document.querySelector<HTMLElement>(".kit-dialogue")!).getByText("收尾者"),
  ).toBeInTheDocument()
})

// 規格「A skill not learned」
test("Card_NotLearned", async () => {
  await openWith([ironCut(true)])

  await openSkill("斬鐵")

  expect(cardHeading()).toBe("Lv 1")
  expect(talkCard()).not.toHaveTextContent("→")
  expect(talkCard()).not.toHaveTextContent("新")
  expect(spoken()).toBe("這一招，\n我想學起來。")
  expect(options()).toEqual(["學習5,000", "取消"])
})

// 規格「Prerequisite not met」
test("Card_PrerequisiteNotMet", async () => {
  await openWith([ironCut(false)])

  await openSkill("斬鐵")

  expect(spoken()).toBe("我得先把十字斬\n練到 Lv 5。")
  expect(talkCard().textContent).toMatch(/需要十字斬Lv 5（未達到）$/)
  expect(shown("button", /^學習/)).toBeDisabled()
})

// 規格「Money not enough」
test("Card_MoneyNotEnough", async () => {
  await openWith([cross(4)], 3_200)

  await openSkill("十字斬")

  expect(spoken()).toBe("錢不夠了，\n我得再存一些。")
  expect(shown("button", /^升級/)).toBeDisabled()
})

// 規格「Maximum level」、奧義卡；裝置返回鍵等於點畫面
test.each([
  ["滿級，點畫面", topped, "Lv 10", "這一招，\n我已經練到頂了。", pressBackground],
  [
    "奧義，裝置返回鍵",
    mastery,
    undefined,
    "這是我練到最後，\n才領悟的一招。",
    () => Promise.resolve(void pressBack()),
  ],
])("Card_WithoutOptions（%s）", async (_, skill, heading, line, dismiss) => {
  await openWith([skill])
  await openSkill(skill.name)

  expect(cardHeading()).toBe(heading)
  expect(spoken()).toBe(line)
  expect(options()).toEqual([])

  await dismiss()

  expect(isTalking()).toBe(false)
})

// 規格「Cancel」「Back key on a skill card」
test.each([
  ["取消", () => click("取消")],
  ["裝置返回鍵", () => Promise.resolve(void pressBack())],
])("Card_Cancel（%s）", async (_, cancel) => {
  const { api, onBack } = await openWith([cross(4)])
  scrollTo(250)
  await openSkill("十字斬")

  await cancel()

  expect(isTalking()).toBe(false)
  expect(api.learnSkill).not.toHaveBeenCalled()
  expect(onBack).not.toHaveBeenCalled()
  expect(scroller().scrollTop).toBe(250)
})

// ── 學習 ──

type Learning = {
  before: LearnableSkill
  after: LearnableSkill
  money?: number
  moneyLeft?: number
}
const learnFrom = async ({ before, after, money = 5_000_000, moneyLeft = 4_820_000 }: Learning) => {
  const held = makeCharacter({ ...warrior, jobId: "job-10", jobName: "劍士", money })
  const api = {
    ...apiWith([swordsman([before])]),
    getMyCharacter: vi
      .fn()
      .mockResolvedValueOnce(held)
      .mockResolvedValue({ ...held, money: moneyLeft }),
    learnSkill: vi.fn().mockResolvedValue(overviewWith([swordsman([after])])),
  }
  const rendered = await openSkills(api)
  await openSkill(before.name)
  await click(before.level === 0 ? /^學習/ : /^升級/)
  return { ...rendered, api }
}

// 規格「Upgrade with the current job」「Money after learning」
test("Learn_Upgrade_KeepsTheCardOpen", async () => {
  const { api, onCharacterChange } = await learnFrom({ before: cross(4), after: cross(5) })

  expect(spoken()).toBe("升到 Lv 5手感更好了，\n要繼續練嗎？")
  expect(cardHeading()).toBe("Lv 5→Lv 6")
  expect(options()).toEqual(["升級180,000", "好了"])
  expect(wallet()).toBe("4,820,000")
  expect(screen.queryByRole("dialog")).toBeNull()
  expect(api.learnSkill).toHaveBeenCalledExactlyOnceWith("skill-31")
  expect(onCharacterChange).toHaveBeenLastCalledWith(expect.objectContaining({ money: 4_820_000 }))

  await click("好了")

  expect(isTalking()).toBe(false)
  expect(skillRow("十字斬")).toHaveTextContent("Lv 5 / 10")
})

// 規格「Learning a new skill」
test("Learn_NewSkill", async () => {
  await learnFrom({
    before: ironCut(true),
    after: ironCut(true, {
      level: 1,
      rows: [{ kind: "Effect", text: "無視護甲 2%" }],
      next: {
        level: 2,
        money: 9_000,
        rows: [{ kind: "Effect", text: "無視護甲 4%" }],
        canLearn: true,
        enoughMoney: true,
      },
    }),
  })

  expect(spoken()).toContain("學會了斬鐵")
  expect(cardHeading()).toBe("Lv 1→Lv 2")
})

// 規格「Not enough money for the next level」
test("Learn_ThenMoneyRunsOut", async () => {
  const after = cross(5)
  await learnFrom({
    before: cross(4),
    after: { ...after, next: { ...after.next!, canLearn: false, enoughMoney: false } },
    moneyLeft: 10,
  })

  expect(spoken()).toBe("升到 Lv 5錢不夠了，\n我得再存一些。")
  expect(shown("button", /^升級/)).toBeDisabled()
  expect(options()[1]).toBe("好了")
})

// 規格「Reaching the maximum level」
test("Learn_ReachesTheMaximum", async () => {
  await learnFrom({ before: cross(9), after: cross(10, { next: null }) })

  expect(spoken()).toBe("升到 Lv 10這一招，\n我已經練到頂了。")
  expect(options()).toEqual([])

  await pressBackground()

  expect(isTalking()).toBe(false)
})

// 規格「Upgrade with a previous job shown」：只帶技能，之後還在同一個職業
test("Learn_WithAPreviousJobShown", async () => {
  const jobs = threeJobs()
  const api = { ...apiWith(jobs), learnSkill: vi.fn().mockResolvedValue(overviewWith(jobs)) }
  await openSkills(api)
  await press(jobRow("劍士"))
  await press(jobRow("術士"))
  await openSkill("魔力增幅")

  await click(/^升級/)
  await click("好了")

  expect(api.learnSkill).toHaveBeenCalledExactlyOnceWith("skill-11")
  expect(jobRow("術士")).toBeInTheDocument()
})

// 學成之後角色重讀不到：錢照這次的花費扣掉，卡片照樣換成新狀態
test("Learn_CharacterReloadFails_TakesTheCostOffTheWallet", async () => {
  const api = {
    ...apiWith([swordsman([cross(4)])]),
    learnSkill: vi.fn().mockResolvedValue(overviewWith([swordsman([cross(5)])])),
  }
  await openSkills(api)
  vi.mocked(api.getMyCharacter).mockRejectedValue(new Error("斷線"))
  await openSkill("十字斬")

  await click(/^升級/)

  expect(spoken()).toBe("升到 Lv 5錢不夠了，\n我得再存一些。")
  expect(wallet()).toBe("6,500")
})

const failLearning = async (error: Error) => {
  const api = { ...apiWith([swordsman([cross(4)])]), learnSkill: vi.fn().mockRejectedValue(error) }
  await openSkills(api)
  await openSkill("十字斬")
  return api
}

// 規格「Server rejection」：錢在別處花掉了，重讀角色，回到同一張卡就是錢不夠的樣子
test("Learn_NotEnoughMoney_ReloadsAndReturnsToTheCard", async () => {
  const api = await failLearning(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
  vi.mocked(api.getMyCharacter).mockResolvedValue(
    makeCharacter({ ...warrior, jobId: "job-10", jobName: "劍士", money: 20 }),
  )

  await click(/^升級/)

  expect(spoken("alert")).toBe("金錢不足剛才沒能集中精神……\n我等一下再試試。")
  expect(screen.queryByRole("alertdialog")).toBeNull()
  expect(options()).toEqual([])
  expect(wallet()).toBe("20")

  await pressBackground()

  expect(cardHeading()).toBe("Lv 4→Lv 5")
  expect(spoken()).toBe("錢不夠了，\n我得再存一些。")
})

// 重讀還沒回來就回到卡片：讀回來時卡片跟著錢包換成錢不夠
test("Learn_NotEnoughMoney_TheOpenCardFollowsTheReloadedMoney", async () => {
  const api = await failLearning(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
  let resolve: (character: CharacterVo) => void = () => {}
  vi.mocked(api.getMyCharacter).mockReturnValue(new Promise((done) => (resolve = done)))
  await click(/^升級/)
  await pressBackground()
  expect(shown("button", /^升級/)).toBeEnabled()

  resolve(makeCharacter({ ...warrior, jobId: "job-10", jobName: "劍士", money: 20 }))
  await wait()

  expect(wallet()).toBe("20")
  expect(shown("button", /^升級/)).toBeDisabled()
  expect(spoken()).toBe("錢不夠了，\n我得再存一些。")
})

// 規格「The request does not reach the server」；裝置返回鍵等於點畫面
test("Learn_ConnectionFailed", async () => {
  await failLearning(new Error("斷線"))

  await click(/^升級/)

  expect(spoken("alert")).toContain("連線失敗")

  pressBack()

  expect(options()).toEqual(["升級180,000", "取消"])
})

// 規格「Second press while sending is ignored」「Back key while sending」
test("Learn_WhileSending_NothingReacts", async () => {
  const api = { ...apiWith([swordsman([cross(4)])]), learnSkill: vi.fn(never) }
  const { onBack } = await openSkills(api)
  await openSkill("十字斬")
  await click(/^升級/)

  await click(/^升級/)
  await click("取消")
  pressBack()

  expect(api.learnSkill).toHaveBeenCalledTimes(1)
  expect(options()).toEqual(["升級180,000", "取消"])
  expect(onBack).not.toHaveBeenCalled()
})

// 規格「Wallet」：技能分頁才有
test("Wallet_OnlyOnTheSkillsPage", async () => {
  await renderCharacter()
  expect(wallet()).toBeNull()

  await press(shown("tab", "技能"))

  expect(wallet()).toBe("128,400")
})
