import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import manifestJson from "../../assets/content-manifest.json"
import { BuffVo } from "../../game/buffs"
import { InnVo } from "../../game/inn"
import { makeCharacter } from "../../test/fixtures"
import { pressBack } from "../../test/deviceBack"
import { allShown, click, shown, wait } from "../../test/talkScreen"
import {
  isTalking,
  mainPortrait,
  never,
  options,
  page,
  press,
  renderCharacter,
  scroller,
  scrollTo,
  spoken,
  summary,
  wallet,
} from "./characterScreenTesting"
import {
  at,
  attackElixir,
  createCharacterApi,
  innWithLodging,
  jobChoices,
  Now,
  statBreakdown,
  warrior,
} from "./testing"

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
  vi.setSystemTime(Now)
})

afterEach(() => {
  vi.useRealTimers()
  window.history.replaceState(null, "", "/")
})

const requests = (api: ReturnType<typeof createCharacterApi>) => [
  api.getMyCharacter,
  api.getAccount,
  api.getBuffs,
  api.getInn,
  api.getSkills,
  api.getCreationOptions,
  api.getJobs,
]

// ── 讀取中與讀取失敗 ──

test("Open_RequestsAllSevenOnce", async () => {
  const { api } = await renderCharacter()

  for (const call of requests(api)) expect(call).toHaveBeenCalledTimes(1)
})

// 規格 character-screen「Loading」
test("Loading_ShowsDashesAndNoPortrait", async () => {
  await renderCharacter({ api: createCharacterApi({ getSkills: vi.fn(never) }) })

  expect(within(summary()).getByRole("heading")).toHaveTextContent("—")
  expect(summary()).not.toHaveTextContent("收尾者")
  expect(within(summary()).getByRole("button", { name: "轉職" })).toBeDisabled()
  expect(within(page("能力")).getAllByTestId("ability")[0]).toHaveTextContent("力量—")
  expect(page("能力")).not.toHaveTextContent("ethan")
  expect(mainPortrait()).toBeNull()

  await press(shown("tab", "技能"))

  expect(wallet()).toBe("—")
  expect(within(page("技能")).queryAllByRole("button")).toEqual([])
  expect(screen.queryByText("現職")).toBeNull()
})

const failOnce = () =>
  createCharacterApi({
    getJobs: vi.fn().mockRejectedValueOnce(new Error("斷線")).mockResolvedValue(jobChoices()),
  })

// 規格「Retry after a failure」
test("LoadFailure_RetryRequestsAllSevenAgain", async () => {
  const { api } = await renderCharacter({ api: failOnce() })

  expect(spoken("alert")).toBe("讀取失敗奇怪，我一時想不起來……")
  expect(options()).toEqual(["再試一次", "回城鎮"])
  expect(screen.queryByRole("alertdialog")).toBeNull()

  await click("再試一次")

  for (const call of requests(api)) expect(call).toHaveBeenCalledTimes(2)
  expect(isTalking()).toBe(false)
  expect(summary()).toHaveTextContent("收尾者")
})

// 收起時留著最後說的那句淡出，不是之前的讀取失敗
test("LoadFailure_AfterARetry_TheNextStepFadesOutWithItsOwnLine", async () => {
  await renderCharacter({ api: failOnce() })
  await click("再試一次")
  await click("登出")

  await click("取消")

  expect(document.querySelector(".kit-dialogue")).toHaveTextContent("今天就到這裡")
})

// 沒有角色也算讀不到
test("LoadFailure_MissingCharacter", async () => {
  await renderCharacter({
    api: createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(null) }),
  })

  expect(spoken("alert")).toContain("讀取失敗")
})

// 規格「Retry fails again」
test("LoadFailure_RetryFailsAgain_SpeaksAgain", async () => {
  await renderCharacter({
    api: createCharacterApi({ getInn: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })

  await click("再試一次")

  expect(spoken("alert")).toContain("讀取失敗")
})

// 規格「Leaving after a failed load」；裝置返回鍵一樣
test.each([
  ["選回城鎮", () => click("回城鎮")],
  ["裝置返回鍵", () => Promise.resolve(void pressBack())],
])("LoadFailure_Leaves（%s）", async (_, leave) => {
  const { onBack } = await renderCharacter({
    api: createCharacterApi({ getInn: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })

  await leave()

  expect(onBack).toHaveBeenCalledTimes(1)
})

// ── 上半部 ──

// 規格「Summary values」
test("Summary_ShowsTheLoadedValues", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 12_450 } })),
    }),
  })
  const line = (name: string) => within(summary()).getByRole("group", { name })

  expect(within(summary()).getByRole("heading")).toHaveTextContent("收尾者")
  expect(summary()).toHaveTextContent("戰士Lv 162男・中央大陸")
  expect(line("熟練度")).toHaveTextContent("熟練度Lv 22,450 / 9,000")
  expect(within(line("熟練度")).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "27")
  expect(line("HP")).toHaveTextContent("HP6,212 / 9,640")
  expect(line("SP")).toHaveTextContent("SP980 / 1,205")
  expect(line("經驗")).toHaveTextContent("經驗42%")
})

// 規格「No job icon and no element」
test("Summary_HasNoImageAndNoElement", async () => {
  await renderCharacter()

  expect(summary().querySelector("img")).toBeNull()
  expect(summary()).not.toHaveTextContent("屬性")
})

// 規格「Portrait by sex」
test("Portrait_FemaleSorcerer", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getMyCharacter: vi
        .fn()
        .mockResolvedValue({ ...warrior, jobId: "job-7", jobName: "術士", sex: 2 }),
    }),
  })

  expect(mainPortrait()).toHaveAttribute("data-asset", "portraits/job-7-female")
})

// 規格「Job without a portrait」：先從清單拿掉，測完放回
test("Portrait_MissingFromTheManifest_ShowsPending", async () => {
  const assets: Record<string, unknown> = manifestJson.assets
  const key = "portraits/job-10-male"
  const removed = assets[key]
  delete assets[key]
  try {
    await renderCharacter({
      api: createCharacterApi({
        getMyCharacter: vi.fn().mockResolvedValue({ ...warrior, jobId: "job-10", jobName: "劍士" }),
      }),
    })

    expect(screen.getByText("立繪待補")).toBeInTheDocument()
    expect(mainPortrait()).toBeNull()
  } finally {
    assets[key] = removed
  }
})

// 規格「The job change button leads to the temple」
test("JobChangeButton_LeavesForTheTemple", async () => {
  const { onOpenJobs } = await renderCharacter()

  await click("轉職")

  expect(onOpenJobs).toHaveBeenCalledTimes(1)
})

// 「城鎮」返回；讀到的角色交回外層
test.each([
  ["返回鍵", () => click("城鎮")],
  ["裝置返回鍵", () => Promise.resolve(void pressBack())],
])("Back_LeavesForTheTown（%s）", async (_, leave) => {
  const latest = makeCharacter({ ...warrior, money: 99 })
  const { onBack, onCharacterChange } = await renderCharacter({
    api: createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(latest) }),
  })

  await leave()

  expect(onBack).toHaveBeenCalledTimes(1)
  expect(onCharacterChange).toHaveBeenCalledWith(latest)
})

// ── 面板往上滑：舞台高 624 時最大偏移 212 ──

// 規格「Raising before scrolling」「Scrolling the content at the full offset」
test("Panel_ScrollingRaisesItBeforeTheContent", async () => {
  await renderCharacter()

  scrollTo(200)
  expect(page("能力").scrollTop).toBe(0)
  expect(summary()).not.toBeVisible()

  scrollTo(100)
  expect(summary()).toBeVisible()

  scrollTo(250)
  expect(page("能力").scrollTop).toBe(38)
})

// 內容的捲動事件比外層晚一拍到：不能拿來改外層位置，否則會打斷手指慣性
test("Panel_ALateContentScrollEventDoesNotMoveIt", async () => {
  await renderCharacter()
  scrollTo(250)
  scroller().scrollTop = 300

  fireEvent.scroll(page("能力"))

  expect(scroller().scrollTop).toBe(300)
})

// 鍵盤移焦點讓內容自己捲了：外層跟上
test("Panel_FollowsTheContentWhenFocusScrollsIt", async () => {
  await renderCharacter()
  page("能力").scrollTop = 100

  fireEvent.scroll(page("能力"))

  expect(scroller().scrollTop).toBe(312)
})

// 規格「Changing the tab keeps the offset」
test.each([
  ["抬到一半", 150, 150],
  ["到頂而且內容捲過", 250, 212],
])("Panel_ChangingTheTabKeepsTheOffset（%s）", async (_, before, after) => {
  await renderCharacter()
  scrollTo(before)

  await press(shown("tab", "技能"))

  expect(scroller().scrollTop).toBe(after)
  expect(page("技能").scrollTop).toBe(0)
})

// 手機網址列收放會改變舞台高：面板留在頂、內容不回頂
test("Panel_AStageHeightChangeKeepsTheContentPosition", async () => {
  const { resize } = await renderCharacter()
  scrollTo(250)

  resize(780)

  expect(page("能力").scrollTop).toBeCloseTo(38)
})

// ── 能力分頁 ──

// 規格「Stat with an equipment bonus」：裸點 412、有效 430，只寫 430
test("Abilities_ShowEffectiveValuesOnly", async () => {
  await renderCharacter()

  expect(within(page("能力")).getAllByTestId("ability")[0]).toHaveTextContent(/^力量430$/)
})

// 規格「Battle values of a physical job」
test("Abilities_ShowTwelveBattleValues", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getMyCharacter: vi.fn().mockResolvedValue({
        ...warrior,
        stats: {
          ...warrior.stats,
          physicalDamage: 1128,
          magicDamage: 0,
          physicalArmor: 864,
          magicArmor: 302,
          hit: 3420,
          evasion: 3420,
          physicalCritical: 3460,
          magicCritical: 2560,
          physicalCriticalResistance: 3420,
          magicCriticalResistance: 2560,
          magicResistance: 2560,
          statusResistance: 2585,
        },
      }),
    }),
  })
  const texts = (id: string) =>
    within(page("能力"))
      .getAllByTestId(id)
      .map((row) => row.textContent)

  expect(texts("combat-row")).toEqual([
    "物理魔法",
    "傷害1,1280",
    "護甲864302",
    "暴擊3,4602,560",
    "暴擊抵抗3,4202,560",
  ])
  expect(texts("combat-single")).toEqual([
    "命中3,420",
    "魔法抵抗2,560",
    "迴避3,420",
    "異常狀態抵抗2,585",
  ])
  expect(page("能力")).not.toHaveTextContent("%")
  expect(page("能力")).not.toHaveTextContent("上限")
})

// 規格「No section headings」
test("Abilities_HaveNoHeadingsForTheNumbers", async () => {
  await renderCharacter()

  const headings = within(page("能力")).getAllByRole("heading")
  expect(headings.map((heading) => heading.textContent)).toEqual(["密藥與住宿"])
})

const bonuses = () =>
  within(within(page("能力")).getByRole("list", { name: "密藥與住宿" })).getAllByRole("listitem")

// 規格「Bonus list」
test("Bonuses_LodgingFirst", async () => {
  await renderCharacter()

  expect(bonuses().map((item) => item.textContent)).toEqual([
    "學徒閣樓經驗×1.1007:00",
    "神力秘藥LV1物理傷害×1.0501:40",
  ])
})

test("Bonuses_CountDownEverySecondAndTurnRed", async () => {
  const soon = BuffVo.create({ ...attackElixir, endsAt: at(601) })
  await renderCharacter({
    api: createCharacterApi({ getBuffs: vi.fn().mockResolvedValue([soon]) }),
  })

  const time = () => within(bonuses()[1]).getByText(/^\d+:\d+$/)
  expect(time()).toHaveTextContent("10:01")
  expect(time()).not.toHaveAttribute("data-ending-soon")

  await wait(2000)

  expect(time()).toHaveTextContent("09:59")
  expect(time()).toHaveAttribute("data-ending-soon")
})

// 規格「Nothing active」
test("Bonuses_NothingActive", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getBuffs: vi.fn().mockResolvedValue([]),
      getInn: vi.fn().mockResolvedValue(InnVo.create({ ...innWithLodging, lodging: null })),
    }),
  })

  expect(within(page("能力")).getByText("目前沒有")).toBeInTheDocument()
})

test("Bonuses_ExpiredOneDisappearsWithoutARequest", async () => {
  const brief = BuffVo.create({ ...attackElixir, endsAt: at(2) })
  const { api } = await renderCharacter({
    api: createCharacterApi({ getBuffs: vi.fn().mockResolvedValue([brief]) }),
  })

  await wait(3000)

  expect(bonuses()).toHaveLength(1)
  expect(api.getBuffs).toHaveBeenCalledTimes(1)
})

// 規格「The abilities page has no wallet」
test("Abilities_HaveNoWallet", async () => {
  await renderCharacter()

  expect(wallet()).toBeNull()
})

// ── 登出 ──

test("SignOut_AsksWithoutNamingTheAccount", async () => {
  await renderCharacter()

  expect(page("能力")).toHaveTextContent("帳號ethan登出")
  await click("登出")

  expect(spoken()).toBe("今天就到這裡，\n先去休息吧？")
  expect(options()).toEqual(["登出", "取消"])
})

// 規格「Confirm sign out」：不送請求，交給外層清掉登入
test("SignOut_Confirm", async () => {
  const { onSignOut } = await renderCharacter()

  await click("登出")
  await click("登出")

  expect(onSignOut).toHaveBeenCalledTimes(1)
})

// 規格「Cancel sign out」；裝置返回鍵等於取消
test.each([
  ["取消", () => click("取消")],
  ["裝置返回鍵", () => Promise.resolve(void pressBack())],
])("SignOut_Cancel（%s）", async (_, cancel) => {
  const { onSignOut, onBack } = await renderCharacter()
  await click("登出")

  await cancel()

  expect(isTalking()).toBe(false)
  expect(page("能力")).toBeInTheDocument()
  expect(onSignOut).not.toHaveBeenCalled()
  expect(onBack).not.toHaveBeenCalled()
})

// ── 能力明細 ──

const detail = () => within(shown("region", "能力明細"))

// 規格「No detail button in normal play」
test("StatDetail_NoEntryWithoutDebug", async () => {
  await renderCharacter()

  expect(screen.queryByRole("button", { name: "明細" })).toBeNull()
})

test("StatDetail_EntryOnlyOnTheAbilitiesPage", async () => {
  await renderCharacter({ debug: true })

  await press(shown("tab", "技能"))

  expect(allShown("button", { name: "明細" })).toEqual([])
})

test("StatDetail_CannotOpenWhileLoading", async () => {
  await renderCharacter({ api: createCharacterApi({ getJobs: vi.fn(never) }), debug: true })

  expect(shown("button", "明細")).toBeDisabled()
})

test("Summary_ExperienceBarMatchesItsText", async () => {
  const character = { ...warrior, experience: 42_900, nextLevelExperience: 100_000 }
  await renderCharacter({
    api: createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(character) }),
  })

  expect(within(summary()).getByText("42%")).toBeInTheDocument()
  expect(shown("progressbar", "經驗")).toHaveAttribute("aria-valuenow", "42")
})

// 規格「Opening the detail with the debug parameter」
test("StatDetail_OpensAtTheTopWithEveryRowCollapsed", async () => {
  const { api } = await renderCharacter({ debug: true })

  await click("明細")

  expect(api.getStatBreakdown).toHaveBeenCalledTimes(1)
  const rows = detail().getAllByRole("button", { expanded: false })
  expect(rows.map((button) => button.textContent)).toEqual([
    "力量430",
    "智力0",
    "敏捷0",
    "精神0",
    "物理傷害671",
    "物理護甲0",
    "魔法護甲0",
    "物理暴擊0",
    "魔法暴擊0",
    "物理暴擊抵抗0",
    "魔法暴擊抵抗0",
    "命中0",
    "迴避0",
    "魔法抵抗0",
    "異常狀態抵抗0",
  ])
  expect(detail().queryAllByRole("button", { expanded: true })).toEqual([])
  expect(document.activeElement).toHaveTextContent("力量")
})

test("StatDetail_ExpandingStrengthListsItsLines", async () => {
  await renderCharacter({ debug: true })
  await click("明細")

  await press(detail().getByRole("button", { name: /^力量/ }))

  const lines = within(detail().getByRole("list", { name: "力量帳目" })).getAllByRole("listitem")
  expect(lines.map((line) => line.textContent)).toEqual([
    "基礎340",
    "裝備+21",
    "熟練度獎勵+30",
    "小計391",
    "職業補正+10%",
    "391 × 110%430",
  ])
  expect(detail().getByRole("button", { name: /^力量/ })).toHaveAttribute("aria-expanded", "true")
})

test("StatDetail_BackReturnsToTheAbilitiesPage", async () => {
  const { onBack } = await renderCharacter({ debug: true })
  await click("明細")

  pressBack()

  expect(allShown("region", { name: "能力明細" })).toEqual([])
  expect(onBack).not.toHaveBeenCalled()
})

// 明細讀不到照舊跳共用的讀取失敗彈窗
test("StatDetail_LoadFailureOffersRetry", async () => {
  const getStatBreakdown = vi
    .fn()
    .mockRejectedValueOnce(new Error("斷線"))
    .mockResolvedValue(statBreakdown)
  await renderCharacter({ api: createCharacterApi({ getStatBreakdown }), debug: true })
  await click("明細")

  await click("再試一次")
  await wait(1000)

  expect(getStatBreakdown).toHaveBeenCalledTimes(2)
  expect(detail().getByRole("button", { name: /^力量/ })).toBeInTheDocument()
})

test.each([
  ["關閉", () => click("關閉")],
  ["裝置返回鍵", () => Promise.resolve(void pressBack())],
])("StatDetail_LeavingAfterAFailure（%s）", async (_, leave) => {
  await renderCharacter({
    api: createCharacterApi({ getStatBreakdown: vi.fn().mockRejectedValue(new Error("斷線")) }),
    debug: true,
  })
  await click("明細")

  await leave()
  await wait(1000)

  expect(allShown("region", { name: "能力明細" })).toEqual([])
  expect(page("能力")).toBeInTheDocument()
})
