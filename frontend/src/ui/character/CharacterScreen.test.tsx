import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import skillPlaceholder from "../../assets/placeholders/skills.svg"
import manifestJson from "../../assets/content-manifest.json"
import { makeCharacter } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { CharacterScreen, type CharacterScreenApi } from "./CharacterScreen"
import { BuffVo } from "../../game/buffs"
import { InnVo } from "../../game/inn"
import { SkillOverviewVo } from "../../game/skillOverview"
import {
  at,
  attackElixir,
  createCharacterApi,
  innWithLodging,
  jobChoices,
  learnableSkill,
  Now,
  overviewWith,
  rows,
  sorcererJob,
  statBreakdown,
  warrior,
  warriorJob,
} from "./testing"

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

type Options = {
  api?: CharacterScreenApi
  onBack?: () => void
  onCharacterChange?: () => void
  onSignOut?: () => void
  onOpenJobs?: () => void
  height?: number
  // 網址帶 ?debug（能力頁才有「明細」入口）
  debug?: boolean
}

const renderCharacter = async ({
  api = createCharacterApi(),
  onBack = vi.fn(),
  onCharacterChange = vi.fn(),
  onSignOut = vi.fn(),
  onOpenJobs = vi.fn(),
  height = 624,
  debug = false,
}: Options = {}) => {
  window.history.replaceState(null, "", debug ? "/?debug" : "/")
  render(
    <StageContext value={{ height, scale: 1 }}>
      <CharacterScreen
        api={api}
        character={warrior}
        onCharacterChange={onCharacterChange}
        onOpenJobs={onOpenJobs}
        onBack={onBack}
        onSignOut={onSignOut}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack, onCharacterChange, onSignOut, onOpenJobs }
}

const card = () => screen.getByRole("group", { name: "冒險者登記證" })

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
  vi.setSystemTime(Now)
})

afterEach(() => {
  vi.useRealTimers()
  window.history.replaceState(null, "", "/")
})

// 規格 character-screen「Loading and load failure」：打開時讀七個 API
test("LoadsSevenRequestsOnOpen", async () => {
  const { api } = await renderCharacter()

  for (const call of [
    api.getMyCharacter,
    api.getAccount,
    api.getBuffs,
    api.getInn,
    api.getSkills,
    api.getCreationOptions,
    api.getJobs,
  ]) {
    expect(call).toHaveBeenCalledTimes(1)
  }
})

// 規格「Loading」：登記證不寫字、手帳畫空白線、立繪不出
test("LoadingShowsFaintBlocks", async () => {
  await renderCharacter({
    api: createCharacterApi({ getSkills: vi.fn(() => new Promise<never>(() => {})) }),
  })

  expect(card()).toHaveAttribute("aria-busy", "true")
  expect(within(card()).queryByText("收尾者")).toBeNull()
  expect(screen.getByLabelText("讀取中")).toBeInTheDocument()
  expect(document.querySelector(".character__portrait img")).toBeNull()
  expect(screen.queryByLabelText("持有金錢")).toBeNull()
})

const closePopup = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

// 任何一個失敗就是整頁讀取失敗；回 null（沒有角色）也算
test("a missing character shows the load failure popup", async () => {
  await renderCharacter({
    api: createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(null) }),
  })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
})

// 規格「Retry after a failure」：共用的讀取失敗彈窗，背後維持讀取中；再試一次重送七個
test("a failed request shows the load failure popup and retry sends all seven again", async () => {
  const api = createCharacterApi()
  const getJobs = vi.fn().mockRejectedValueOnce(new Error("斷線"))
  getJobs.mockImplementation(api.getJobs)
  await renderCharacter({ api: { ...api, getJobs } })

  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).toBeInTheDocument()
  expect(card()).toHaveAttribute("aria-busy", "true")
  expect(document.querySelector(".character__blank")).not.toBeNull()
  expect(screen.getByRole("status", { name: "讀取中" })).toBeInTheDocument()
  expect(screen.queryByRole("alert")).toBeNull()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  for (const call of [
    api.getMyCharacter,
    api.getAccount,
    api.getBuffs,
    api.getInn,
    api.getSkills,
    api.getCreationOptions,
    getJobs,
  ]) {
    expect(call).toHaveBeenCalledTimes(2)
  }
  expect(within(card()).getByText("收尾者")).toBeInTheDocument()
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).toBeNull()
})

test("回城鎮 leaves the character screen", async () => {
  const { onBack } = await renderCharacter({
    api: createCharacterApi({ getSkills: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "回城鎮" }))
  await closePopup()

  expect(onBack).toHaveBeenCalledTimes(1)
})

// 規格「Card values」：用讀回來的角色；熟練度取職業清單裡現職那一筆（12,450 點 → Lv 2、2,450 / 9,000）
test("CardShowsTheCharacter", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 12_450 } })),
    }),
  })

  const registration = card()
  for (const text of [
    "收尾者",
    "戰士",
    "Lv 162",
    "Lv 2",
    "2,450 / 9,000",
    "男",
    "中央大陸",
    "6,212 / 9,640",
    "980 / 1,205",
    "42%",
  ]) {
    expect(within(registration).getByText(text)).toBeInTheDocument()
  }
  expect(registration).toHaveTextContent("熟練度 Lv 2")
  expect(within(registration).getByRole("button", { name: "轉職" })).toBeInTheDocument()
})

// 規格「Registration card and portrait」：登記卡有性別與出生地，沒有屬性
test("CardHasNoElement", async () => {
  await renderCharacter()

  const registration = card()
  expect(within(registration).getByText("性別")).toBeInTheDocument()
  expect(within(registration).getByText("出生地")).toBeInTheDocument()
  expect(within(registration).queryByText("屬性")).not.toBeInTheDocument()
})

// 規格「No job icon beside the job name」
test("RegistrationCardHasNoJobIcon", async () => {
  await renderCharacter()

  expect(within(card()).getByText("戰士")).toBeInTheDocument()
  expect(card().querySelector("img")).toBeNull()
})

// 規格「Proficiency at level 5」：Lv Max、旁邊沒有數字
test("CardProficiencyAtLevelFive", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 50_000 } })),
    }),
  })

  const proficiency = card().querySelector(".registration__proficiency")!
  expect(proficiency).toHaveTextContent(/^熟練度 Lv Max$/)
})

// 規格「Proficiency at level 0」
test("CardProficiencyAtLevelZero", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 1_260 } })),
    }),
  })

  expect(card()).toHaveTextContent("熟練度 Lv 0")
  expect(within(card()).getByText("1,260 / 4,000")).toBeInTheDocument()
})

// 規格「Portrait by sex」
test("PortraitBySex", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getMyCharacter: vi
        .fn()
        .mockResolvedValue({ ...warrior, jobId: "job-7", jobName: "術士", sex: 2 }),
    }),
  })

  expect(document.querySelector(".character__portrait img")).toHaveAttribute(
    "data-asset",
    "portraits/job-7-female",
  )
})

// 規格「Job without a portrait」：清單沒有劍士的立繪時只顯示立繪待補（先從清單拿掉，測完放回）
test("JobWithoutPortraitShowsPlaceholder", async () => {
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

    const portrait = document.querySelector(".character__portrait")!
    expect(portrait).toHaveTextContent("立繪待補")
    expect(portrait.querySelector("img")).toBeNull()
  } finally {
    assets[key] = removed
  }
})

// 規格「Wallet」：只在技能頁，在職業列上面
test("WalletIsAboveTheJobSwitcherOnTheSkillsPage", async () => {
  await renderCharacter()

  fireEvent.click(screen.getByRole("tab", { name: "技能" }))

  const wallet = screen.getByLabelText("持有金錢")
  expect(wallet).toHaveTextContent("128,400")
  expect(wallet.nextElementSibling).toBe(screen.getByRole("button", { name: /^切換職業/ }))
})

// 規格「The abilities page has no wallet」
test("TheAbilitiesPageHasNoWallet", async () => {
  await renderCharacter()

  expect(screen.queryByLabelText("持有金錢")).toBeNull()
})

// 手機網址列收放會改變舞台高：手帳留在頂、內容不回頂
test("Journal_AStageHeightChangeKeepsTheContentPosition", async () => {
  const screenAt = (height: number) => (
    <StageContext value={{ height, scale: 1 }}>
      <CharacterScreen
        api={api}
        character={warrior}
        onCharacterChange={ignore}
        onOpenJobs={ignore}
        onBack={ignore}
        onSignOut={ignore}
      />
    </StageContext>
  )
  const api = createCharacterApi()
  const ignore = () => {}
  const { rerender } = render(screenAt(624))
  await flush()
  fireEvent.click(screen.getByRole("tab", { name: "技能" }))
  scrollJournal(350)

  rerender(screenAt(780))

  expect(journalPage().scrollTop).toBeCloseTo(45.48)
  expect(document.querySelector(".character")).toHaveClass("character--raised")
})

const journal = () => document.querySelector<HTMLElement>(".character__scroll")!
const journalPage = () => document.querySelector<HTMLElement>(".character__page")!
const scrollJournal = (position: number) => {
  journal().scrollTop = position
  fireEvent.scroll(journal())
}

// 規格「The journal slides over the desk」：先抬手帳（最多 304.52），到頂才捲內容、立繪與登記證淡出
test("Journal_ScrollingRaisesTheJournalBeforeTheContent", async () => {
  await renderCharacter()
  const screenRoot = document.querySelector(".character")!

  scrollJournal(200)
  expect(journalPage().scrollTop).toBe(0)
  expect(screenRoot).not.toHaveClass("character--raised")

  scrollJournal(350)
  expect(journalPage().scrollTop).toBeCloseTo(45.48)
  expect(screenRoot).toHaveClass("character--raised")
})

// 紙頁的捲動事件比外層晚一拍到：不能拿來改外層位置，否則會打斷手指慣性與平滑捲動
test("Journal_ALatePageScrollEventDoesNotMoveTheJournal", async () => {
  await renderCharacter()
  scrollJournal(350)
  journal().scrollTop = 400

  fireEvent.scroll(journalPage())

  expect(journal().scrollTop).toBe(400)
})

// 鍵盤移焦點讓紙頁自己捲了：外層跟上
test("Journal_FollowsThePageWhenFocusScrollsIt", async () => {
  await renderCharacter()
  journalPage().scrollTop = 100

  fireEvent.scroll(journalPage())

  expect(journal().scrollTop).toBeCloseTo(404.52)
})

// 規格「Changing the tab keeps the height」
test.each([
  ["抬到一半", 200, 200],
  ["到頂而且內容捲過", 350, 304.52],
])("Journal_ChangingTheTabKeepsTheHeight（%s）", async (_, before, after) => {
  await renderCharacter()
  scrollJournal(before)

  fireEvent.click(screen.getByRole("tab", { name: "技能" }))

  expect(journal().scrollTop).toBeCloseTo(after)
  expect(journalPage().scrollTop).toBe(0)
})

// 規格「Open from the gate」：先停能力頁
test("OpensOnTheAbilitiesPage", async () => {
  await renderCharacter()

  expect(screen.getByRole("tab", { name: "能力" })).toHaveAttribute("aria-selected", "true")
  expect(screen.getByRole("tab", { name: "技能" })).toHaveAttribute("aria-selected", "false")
  fireEvent.click(screen.getByRole("tab", { name: "技能" }))
  expect(screen.getByRole("tab", { name: "技能" })).toHaveAttribute("aria-selected", "true")
})

// 規格 Scenario「Battle values of a physical job」：物理｜魔法對照表四列＋四個單一值，千分位、沒有百分比，不列 HP、SP 上限
test("AbilitiesPage_ShowsTwelveBattleValues", async () => {
  const latest = makeCharacter({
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
  })
  await renderCharacter({
    api: createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(latest) }),
  })

  const section = screen.getByRole("heading", { name: "戰鬥數值" }).parentElement!
  const rows = [...section.querySelectorAll(".character-combat-row")].map((row) => row.textContent)
  expect(rows).toEqual([
    "物理魔法",
    "傷害1,1280",
    "護甲864302",
    "暴擊3,4602,560",
    "暴擊抵抗3,4202,560",
  ])
  const singles = [...section.querySelectorAll(".character-stat")].map((cell) => cell.textContent)
  expect(singles).toEqual(["命中3,420", "魔法抵抗2,560", "迴避3,420", "異常狀態抵抗2,585"])
  expect(section).not.toHaveTextContent("%")
  expect(section).not.toHaveTextContent(/HP|SP/)
})

// ── 能力明細（規格 job-mastery-rewards「Stat detail page」）──
const statDetailRegion = () => screen.getByRole("region", { name: "能力明細" })

// 規格 character-screen「Abilities page」：明細只留作除錯，網址沒帶 debug 時沒有入口
test("StatDetail_HasNoEntryWithoutDebug", async () => {
  await renderCharacter()

  expect(screen.queryByRole("button", { name: "能力明細" })).toBeNull()
  expect(screen.queryByRole("button", { name: "戰鬥數值明細" })).toBeNull()
  expect(screen.getByRole("tabpanel", { name: "能力" })).not.toHaveTextContent("明細")
})

test("StatDetail_DebugShowsBothEntriesThatOpenTheDetail", async () => {
  await renderCharacter({ debug: true })

  expect(screen.getByRole("button", { name: "戰鬥數值明細" })).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "能力明細" }))
  await flush()

  expect(within(statDetailRegion()).getByRole("button", { name: /^力量/ })).toBeInTheDocument()
})

// 情境「Opening the detail from 戰鬥數值」
test("StatDetail_OpensFromCombatWithEveryRowCollapsed", async () => {
  const api = createCharacterApi()
  await renderCharacter({ api, debug: true })

  fireEvent.click(screen.getByRole("button", { name: "戰鬥數值明細" }))
  await flush()

  expect(api.getStatBreakdown).toHaveBeenCalledTimes(1)
  const rowButtons = within(statDetailRegion()).getAllByRole("button", { expanded: false })
  expect(rowButtons.map((button) => button.textContent)).toEqual([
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
  expect(within(statDetailRegion()).queryAllByRole("button", { expanded: true })).toEqual([])
  expect(document.activeElement).toHaveTextContent("物理傷害")
})

// 情境「A stat with flat and percent parts」
test("StatDetail_ExpandingStrengthListsItsLines", async () => {
  await renderCharacter({ debug: true })
  fireEvent.click(screen.getByRole("button", { name: "能力明細" }))
  await flush()

  fireEvent.click(within(statDetailRegion()).getByRole("button", { name: /^力量/ }))

  const lines = within(statDetailRegion()).getByRole("list", { name: "力量帳目" })
  expect(
    within(lines)
      .getAllByRole("listitem")
      .map((line) => line.textContent),
  ).toEqual(["基礎340", "裝備+21", "熟練度獎勵+30", "小計391", "職業補正+10%", "391 × 110%430"])
  expect(within(statDetailRegion()).getByRole("button", { name: /^力量/ })).toHaveAttribute(
    "aria-expanded",
    "true",
  )
})

// 讀取失敗沿用共用的讀取失敗彈窗；「關閉」回能力頁
test("StatDetail_LoadFailureOffersRetryAndClose", async () => {
  const getStatBreakdown = vi
    .fn()
    .mockRejectedValueOnce(new Error("斷線"))
    .mockResolvedValue(statBreakdown)
  await renderCharacter({ api: createCharacterApi({ getStatBreakdown }), debug: true })
  fireEvent.click(screen.getByRole("button", { name: "能力明細" }))
  await flush()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  expect(getStatBreakdown).toHaveBeenCalledTimes(2)
  expect(within(statDetailRegion()).getByRole("button", { name: /^力量/ })).toBeInTheDocument()
})

test("StatDetail_CloseAfterFailureReturnsToTheAbilitiesPage", async () => {
  await renderCharacter({
    api: createCharacterApi({ getStatBreakdown: vi.fn().mockRejectedValue(new Error("斷線")) }),
    debug: true,
  })
  fireEvent.click(screen.getByRole("button", { name: "能力明細" }))
  await flush()

  fireEvent.click(screen.getByRole("button", { name: "關閉" }))
  await closePopup()

  expect(screen.queryByRole("region", { name: "能力明細" })).toBeNull()
  expect(screen.getByRole("tabpanel", { name: "能力" })).toBeInTheDocument()
})

// 「城鎮」返回；讀到的角色交回外層
test("BackReturnsToTown", async () => {
  const latest = makeCharacter({ ...warrior, money: 99 })
  const { onBack, onCharacterChange } = await renderCharacter({
    api: createCharacterApi({ getMyCharacter: vi.fn().mockResolvedValue(latest) }),
  })

  fireEvent.click(screen.getByRole("button", { name: "城鎮" }))

  expect(onBack).toHaveBeenCalledTimes(1)
  expect(onCharacterChange).toHaveBeenCalledWith(latest)
})

// 規格 character-screen「The job change button leads to the temple」
test("TheJobChangeButtonLeavesForTheTemple", async () => {
  const { onOpenJobs } = await renderCharacter()
  fireEvent.click(within(card()).getByRole("button", { name: "轉職" }))
  expect(onOpenJobs).toHaveBeenCalledTimes(1)
})

// ── 能力頁 ──
const abilities = () => screen.getByRole("tabpanel", { name: "能力" })
const statRow = (label: string) =>
  within(abilities()).getByText(label).closest<HTMLElement>(".character-stat")!
const bonusList = () => within(abilities()).getByRole("list", { name: "密藥與住宿" })

// 規格「Stat with an equipment bonus」：裸點 412、有效 430，只寫 430
test("StatShowsEffectiveValueWithoutBonus", async () => {
  await renderCharacter()

  expect(statRow("力量")).toHaveTextContent(/^力量430$/)
})

// 規格「Bonus list」：住宿第一、再來密藥，時間格式同城鎮
test("BonusListLodgingFirst", async () => {
  await renderCharacter()

  const items = within(bonusList()).getAllByRole("listitem")
  expect(items.map((item) => item.querySelector(".character-bonus__name")?.textContent)).toEqual([
    "學徒閣樓",
    "神力秘藥LV1",
  ])
  expect(items[0]).toHaveTextContent("07:00")
  expect(items[1]).toHaveTextContent("物理傷害 ×1.05")
  expect(items[1]).toHaveTextContent("01:40")
})

// 每秒倒數；不到 10 分鐘轉紅
test("BonusCountsDownEverySecond", async () => {
  const soon = BuffVo.create({ ...attackElixir, endsAt: at(601) })
  await renderCharacter({
    api: createCharacterApi({ getBuffs: vi.fn().mockResolvedValue([soon]) }),
  })
  const elixir = () => within(bonusList()).getAllByRole("listitem")[1]

  expect(elixir()).toHaveTextContent("10:01")
  expect(elixir()).not.toHaveAttribute("data-ending-soon")
  await act(async () => {
    await vi.advanceTimersByTimeAsync(2000)
  })

  expect(elixir()).toHaveTextContent("09:59")
  expect(elixir()).toHaveAttribute("data-ending-soon", "true")
})

// 規格「Nothing active」
test("NothingActiveText", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getBuffs: vi.fn().mockResolvedValue([]),
      getInn: vi.fn().mockResolvedValue(InnVo.create({ ...innWithLodging, lodging: null })),
    }),
  })

  expect(within(abilities()).getByText("沒有生效中的密藥或住宿")).toBeInTheDocument()
})

// 到期的直接拿掉，不重讀
test("ExpiredBonusDisappearsWithoutRequest", async () => {
  const brief = BuffVo.create({ ...attackElixir, endsAt: at(2) })
  const { api } = await renderCharacter({
    api: createCharacterApi({ getBuffs: vi.fn().mockResolvedValue([brief]) }),
  })

  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000)
  })

  expect(within(bonusList()).getAllByRole("listitem")).toHaveLength(1)
  expect(api.getBuffs).toHaveBeenCalledTimes(1)
})

// 規格「Sign out from the abilities page」
test("SignOutAsksWithUsername", async () => {
  await renderCharacter()

  fireEvent.click(within(abilities()).getByRole("button", { name: "登出" }))

  expect(within(abilities()).getByText("ethan")).toBeInTheDocument()
  expect(screen.getByRole("dialog", { name: "登出" })).toHaveTextContent("要登出 ethan 嗎？")
})

// 規格「Cancel sign out」
test("CancelSignOut", async () => {
  const { onSignOut } = await renderCharacter()

  fireEvent.click(within(abilities()).getByRole("button", { name: "登出" }))
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "登出" })).getByRole("button", { name: "取消" }),
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

  expect(screen.queryByRole("dialog", { name: "登出" })).toBeNull()
  expect(onSignOut).not.toHaveBeenCalled()
})

// 規格「Confirm sign out」：不送請求，交給外層清掉登入
test("ConfirmSignOutCallsBack", async () => {
  const { onSignOut } = await renderCharacter()

  fireEvent.click(within(abilities()).getByRole("button", { name: "登出" }))
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "登出" })).getByRole("button", { name: "登出" }),
  )

  expect(onSignOut).toHaveBeenCalledTimes(1)
})

// ── 技能頁 ──
const skillsPanel = () => screen.getByRole("tabpanel", { name: "技能" })
const switcher = () => within(skillsPanel()).getByRole("button", { name: /^切換職業/ })
const cardOf = (name: string) =>
  within(skillsPanel())
    .getByRole("button", { name: new RegExp(`^${name}`) })
    .closest<HTMLElement>(".skill-card")!
const openSkills = async (api = createCharacterApi()) => {
  const rendered = await renderCharacter({ api })
  fireEvent.click(screen.getByRole("tab", { name: "技能" }))
  return rendered
}

// 規格「Skills page job switcher」：每次打開停目前職業
test("SkillsPageStartsOnCurrentJob", async () => {
  await openSkills()

  expect(switcher()).toHaveTextContent("戰士")
  expect(switcher()).toHaveTextContent("現職")
  expect(
    within(skillsPanel()).getAllByRole("button", { name: /^(爆氣|防禦心得|破滅一擊|嗜血)/ }),
  ).toHaveLength(4)
})

// 規格「Switcher of the current job」：技能點拿掉了
test("SwitcherHasNoSkillPoints", async () => {
  await openSkills()

  expect(switcher()).toHaveTextContent("Class I・見習・已學 3 / 4 招")
  expect(skillsPanel()).not.toHaveTextContent("技能點")
})

// 規格「Choosing a previous job」：選了只列那個職業學過的
test("ChoosingPreviousJobListsLearnedOnly", async () => {
  await openSkills()

  fireEvent.click(switcher())
  const picker = within(skillsPanel()).getByRole("group", { name: "職業清單" })
  expect(within(picker).getByRole("button", { name: /術士/ })).toHaveTextContent("已學 1 招")
  fireEvent.click(within(picker).getByRole("button", { name: /術士/ }))

  expect(within(skillsPanel()).queryByRole("group", { name: "職業清單" })).toBeNull()
  expect(switcher()).toHaveTextContent("術士")
  expect(switcher()).not.toHaveTextContent("現職")
  expect(within(skillsPanel()).getByRole("button", { name: /^魔力增幅/ })).toBeInTheDocument()
  expect(within(skillsPanel()).queryByRole("button", { name: /^爆氣/ })).toBeNull()
})

const classTab = (name: RegExp) =>
  within(screen.getByRole("tablist", { name: "職業階級" })).getByRole("tab", { name })
const listedJobs = () =>
  within(screen.getByRole("group", { name: "職業清單" }))
    .getAllByRole("button")
    .map((row) => row.textContent)
// 戰士（現職）＋學過 2 招的術士在 I、學過 1 招的劍士在 II
const openSkillsOfThreeJobs = () =>
  openSkills(
    createCharacterApi({
      getSkills: vi.fn().mockResolvedValue(
        overviewWith([
          warriorJob(),
          sorcererJob({
            skills: [
              learnableSkill({ id: "skill-11", name: "魔力增幅", level: 3 }),
              learnableSkill({ id: "skill-21", name: "火球術", level: 1 }),
            ],
          }),
          sorcererJob({
            jobId: "job-10",
            jobName: "劍士",
            tier: 2,
            skills: [learnableSkill({ id: "skill-31", name: "十字斬", level: 1 })],
          }),
        ]),
      ),
    }),
  )

// 規格「Job list entries」
test("JobList_ShowsTheClassOfTheCurrentJobAndDisablesEmptyClasses", async () => {
  await openSkillsOfThreeJobs()

  fireEvent.click(switcher())

  expect(classTab(/^Class I /)).toHaveAttribute("aria-selected", "true")
  expect(listedJobs()).toEqual(["戰士現職", "術士已學 2 招"])
  expect(classTab(/^Class II /)).toBeEnabled()
  for (const name of [/^Class III /, /^Class IV /, /^Class V /])
    expect(classTab(name)).toBeDisabled()
})

// 規格「Changing the class tab」
test("JobList_ChangingTheClassTabListsThatClass", async () => {
  await openSkillsOfThreeJobs()
  fireEvent.click(switcher())

  fireEvent.click(classTab(/^Class II /))

  expect(classTab(/^Class II /)).toHaveAttribute("aria-selected", "true")
  expect(listedJobs()).toEqual(["劍士已學 1 招"])
})

// 規格「The list opens on the shown job's class」：上次看別的階級不算
test("JobList_OpensOnTheClassOfTheShownJob", async () => {
  await openSkillsOfThreeJobs()
  fireEvent.click(switcher())
  fireEvent.click(classTab(/^Class II /))
  fireEvent.click(screen.getByRole("button", { name: /^劍士/ }))

  fireEvent.click(switcher())
  expect(classTab(/^Class II /)).toHaveAttribute("aria-selected", "true")

  fireEvent.click(classTab(/^Class I /))
  fireEvent.click(switcher())
  fireEvent.click(switcher())
  expect(classTab(/^Class II /)).toHaveAttribute("aria-selected", "true")
})

// 規格「Pressing outside closes the list」
test("JobList_PressingTheCoverClosesIt", async () => {
  await openSkillsOfThreeJobs()
  fireEvent.click(switcher())

  fireEvent.click(screen.getByTestId("job-list-cover"))

  expect(screen.queryByRole("group", { name: "職業清單" })).toBeNull()
  expect(switcher()).toHaveTextContent("戰士")
})

// 換職業：手帳高度不變、內容回到頂
test("JobList_ChoosingAJobKeepsTheHeight", async () => {
  await openSkillsOfThreeJobs()
  scrollJournal(350)
  fireEvent.click(switcher())

  fireEvent.click(screen.getByRole("button", { name: /^術士/ }))

  expect(journal().scrollTop).toBeCloseTo(304.52)
  expect(journalPage().scrollTop).toBe(0)
})

// 規格「Expanding a card brings its button into view」：升級列下緣超出舞台底 120 → 手帳往上 120
test("Journal_ExpandingACardRaisesTheJournalToItsButton", async () => {
  const scrollTo = vi.fn()
  await openSkills()
  journal().scrollTo = scrollTo
  const rect = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (
    this: Element,
  ) {
    const bottom = this.classList.contains("skill-card__foot") ? 744 : 624
    return new DOMRect(0, 0, 390, bottom)
  })

  fireEvent.click(within(cardOf("爆氣")).getByRole("button", { expanded: false }))

  rect.mockRestore()
  expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 120 }))
})

// 規格「The switcher and its list have no images」
test("SwitcherAndItsListHaveNoImages", async () => {
  const sorcerer = sorcererJob({
    skills: [
      learnableSkill({ id: "skill-11", name: "魔力增幅", level: 3 }),
      learnableSkill({ id: "skill-21", name: "火球術", level: 1 }),
    ],
  })
  await openSkills(
    createCharacterApi({
      getSkills: vi.fn().mockResolvedValue(overviewWith([warriorJob(), sorcerer])),
    }),
  )

  fireEvent.click(switcher())

  const picker = within(skillsPanel()).getByRole("group", { name: "職業清單" })
  expect(switcher().querySelector("img")).toBeNull()
  expect(picker.querySelector("img")).toBeNull()
  expect(
    within(picker)
      .getAllByRole("button")
      .map((row) => row.textContent),
  ).toEqual(["戰士現職", "術士已學 2 招"])
})

// 規格 job-mastery-rewards「Mastery skills on the skills page」情境「Mastery card」
test("SkillsPage_MasteryCardIsLastWithoutUpgradeRow", async () => {
  const warrior = warriorJob()
  const unyielding = learnableSkill({
    id: "skill-601",
    name: "不屈",
    slotType: "Passive",
    level: 1,
    maxLevel: 1,
    rows: [{ kind: "Effect", text: "物理傷害 +15%" }],
    next: null,
    mastery: true,
  })
  await openSkills(
    createCharacterApi({
      getSkills: vi
        .fn()
        .mockResolvedValue(
          overviewWith([warriorJob({ skills: [...warrior.skills, unyielding] }), sorcererJob()]),
        ),
    }),
  )

  const cards = within(skillsPanel()).getAllByRole("button", { expanded: false })
  expect(cards.at(-1)).toHaveTextContent(/^不屈奧義/)
  expect(switcher()).toHaveTextContent("已學 3 / 4 招")

  fireEvent.click(cards.at(-1)!)

  const card = cardOf("不屈")
  expect(card).toHaveTextContent("物理傷害 +15%")
  expect(card).not.toHaveTextContent("Lv")
  expect(card).not.toHaveTextContent("精通")
  expect(within(card).queryByRole("button", { name: /升級|學習/ })).toBeNull()
})

// 規格 character-screen「A skill without an image」：
// 清單沒有元素劍士四招的圖示時，技能頁照該類顯示佔位圖（測試時先把四張從清單拿掉，圖匯入之後也成立）
test("ElementalSwordsmanSkillsWithoutIconsShowPlaceholders", async () => {
  const assets: Record<string, unknown> = manifestJson.assets
  const ids = ["skill-791", "skill-792", "skill-793", "skill-613"]
  const removed = ids.map((id) => [`skills/${id}`, assets[`skills/${id}`]] as const)
  for (const [key] of removed) delete assets[key]
  try {
    const skill = (id: string, name: string, slotType: "Active" | "Passive", mastery = false) =>
      learnableSkill({
        id,
        name,
        slotType,
        icon: null,
        level: 1,
        maxLevel: mastery ? 1 : 10,
        next: null,
        mastery,
      })
    await openSkills(
      createCharacterApi({
        getSkills: vi.fn().mockResolvedValue(
          SkillOverviewVo.create({
            jobId: "job-18",
            skills: [],
            slots: [],
            jobs: [
              warriorJob({
                jobId: "job-18",
                jobName: "元素劍士",
                tier: 2,
                current: true,
                skills: [
                  skill("skill-791", "元素斬", "Active"),
                  skill("skill-792", "元素汲取", "Active"),
                  skill("skill-793", "元素護體", "Passive"),
                  skill("skill-613", "元素共鳴", "Passive", true),
                ],
              }),
            ],
          }),
        ),
      }),
    )

    for (const [id, name] of [
      ["skill-791", "元素斬"],
      ["skill-792", "元素汲取"],
      ["skill-793", "元素護體"],
      ["skill-613", "元素共鳴"],
    ]) {
      const icon = cardOf(name).querySelector(`img[data-asset="skills/${id}"]`)
      expect(icon).toHaveAttribute("src", skillPlaceholder)
    }
  } finally {
    for (const [key, entry] of removed) if (entry !== undefined) assets[key] = entry
  }
})

// 規格 character-screen「A skill without an image」：
// 清單沒有咒術師四招的圖示時，技能頁照該類顯示佔位圖（測試時先把四張從清單拿掉，圖匯入之後也成立）
test("HexerSkillsWithoutIconsShowPlaceholders", async () => {
  const assets: Record<string, unknown> = manifestJson.assets
  const ids = ["skill-801", "skill-802", "skill-803", "skill-614"]
  const removed = ids.map((id) => [`skills/${id}`, assets[`skills/${id}`]] as const)
  for (const [key] of removed) delete assets[key]
  try {
    const skill = (id: string, name: string, slotType: "Active" | "Passive", maxLevel: number) =>
      learnableSkill({
        id,
        name,
        slotType,
        icon: null,
        level: 1,
        maxLevel,
        next: null,
        mastery: maxLevel === 1,
      })
    await openSkills(
      createCharacterApi({
        getSkills: vi.fn().mockResolvedValue(
          SkillOverviewVo.create({
            jobId: "job-19",
            skills: [],
            slots: [],
            jobs: [
              warriorJob({
                jobId: "job-19",
                jobName: "咒術師",
                tier: 2,
                current: true,
                skills: [
                  skill("skill-801", "施毒", "Active", 10),
                  skill("skill-802", "虛弱印記", "Active", 10),
                  skill("skill-803", "厄運", "Passive", 5),
                  skill("skill-614", "蝕骨", "Passive", 1),
                ],
              }),
            ],
          }),
        ),
      }),
    )

    for (const [id, name] of [
      ["skill-801", "施毒"],
      ["skill-802", "虛弱印記"],
      ["skill-803", "厄運"],
      ["skill-614", "蝕骨"],
    ]) {
      const icon = cardOf(name).querySelector(`img[data-asset="skills/${id}"]`)
      expect(icon).toHaveAttribute("src", skillPlaceholder)
    }
  } finally {
    for (const [key, entry] of removed) if (entry !== undefined) assets[key] = entry
  }
})

// 規格「The tag carries the role」：類型寫在標籤，不寫進技能資訊
test("SkillsPage_TagCarriesTheRole", async () => {
  const role = (text: string) => [{ kind: "Role" as const, text }]
  await openSkills(
    createCharacterApi({
      getSkills: vi.fn().mockResolvedValue(
        overviewWith([
          warriorJob({
            skills: [
              learnableSkill({ id: "skill-701", name: "重斬", rows: role("攻擊") }),
              learnableSkill({ rows: role("輔助") }),
              learnableSkill({ id: "skill-702", name: "鐵壁", slotType: "Passive", rows: [] }),
            ],
          }),
        ]),
      ),
    }),
  )
  const tagOf = (name: string) => cardOf(name).querySelector(".skill-card__type")?.textContent

  expect(["重斬", "爆氣", "鐵壁"].map(tagOf)).toEqual(["主動・攻擊", "主動・輔助", "被動"])
})

// 技能頁不出現「熟練度」
test("SkillsPageNeverSaysProficiency", async () => {
  await openSkills()
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /^爆氣/ }))

  expect(skillsPanel()).not.toHaveTextContent("熟練度")
})

// 一次只展開一張
test("OneCardExpandedAtATime", async () => {
  await openSkills()
  const header = (name: string) =>
    within(skillsPanel()).getByRole("button", { name: new RegExp(`^${name}`) })

  fireEvent.click(header("爆氣"))
  expect(header("爆氣")).toHaveAttribute("aria-expanded", "true")
  fireEvent.click(header("防禦心得"))

  expect(header("爆氣")).toHaveAttribute("aria-expanded", "false")
  expect(header("防禦心得")).toHaveAttribute("aria-expanded", "true")
})

// 規格「An expanded card compares with the next level」；花費行
test("CardComparesWithTheNextLevel", async () => {
  await openSkills()
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /^爆氣/ }))
  const card = cardOf("爆氣")

  expect(card).toHaveTextContent("Lv 6/10")
  expect(within(card).getByRole("heading")).toHaveTextContent(/^Lv 6 → Lv 7$/)
  expect(within(card).getByTestId("skill-facts")).toHaveTextContent(/^機率 90% → 100%消耗 SP 12$/)
  expect(within(card).getByTestId("skill-effect")).toHaveTextContent(
    /^自己物理傷害 \+6% → \+7%，3 回合$/,
  )
  expect(card).toHaveTextContent("升級需要27,000 金錢")
  expect(card).not.toHaveTextContent("技能點")
  expect(within(card).getByRole("button", { name: "升級" })).toBeEnabled()
})

// 規格「Disabled reasons」
test("DisabledSealShowsReasons", async () => {
  await openSkills()
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /^嗜血/ }))
  const card = cardOf("嗜血")

  expect(card).toHaveTextContent("未習得")
  // 規格「A skill not learned shows level 1」
  expect(within(card).getByRole("heading")).toHaveTextContent(/^Lv 1$/)
  expect(within(card).getByTestId("skill-facts")).toHaveTextContent(/^發動 HP 低於 50%消耗 SP 10$/)
  expect(card).not.toHaveTextContent(/→|新/)
  expect(within(card).getByRole("button", { name: "學習" })).toBeDisabled()
  expect(card).toHaveTextContent("前置技能：破滅一擊 Lv 3・金錢不足")
  expect(within(card).getByText("12,000 金錢")).toHaveClass("skill-card__cost--short")
})

// 規格「Maximum level」
test("MaxLevelShowsSeal", async () => {
  await openSkills(
    createCharacterApi({
      getSkills: vi
        .fn()
        .mockResolvedValue(
          overviewWith([warriorJob({ skills: [learnableSkill({ level: 10, next: null })] })]),
        ),
    }),
  )
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /^爆氣/ }))
  const card = cardOf("爆氣")

  expect(card).toHaveTextContent("已達最高等級")
  expect(card).toHaveTextContent("精通")
  expect(within(card).queryByRole("heading")).toBeNull()
  expect(within(card).getByTestId("skill-facts")).toHaveTextContent(/^機率 90%消耗 SP 12$/)
  expect(within(card).queryByRole("button", { name: "升級" })).toBeNull()
})

// 沒有說明的技能寫「（說明待補）」
test("EmptyDescriptionShowsPending", async () => {
  await openSkills()
  fireEvent.click(switcher())
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /術士/ }))

  expect(cardOf("魔力增幅")).toHaveTextContent("（說明待補）")
})

// ── 升級與學習 ──
const upgraded = (level: number) =>
  overviewWith([
    warriorJob({
      skills: [
        learnableSkill({
          level,
          rows: rows("機率 100%", "SP 12", "自己物理傷害 +7%，3 回合"),
          next: level >= 10 ? null : learnableSkill().next,
        }),
        ...warriorJob().skills.slice(1),
      ],
    }),
    sorcererJob(),
  ])

const pressSeal = (skill: string, seal: "升級" | "學習" = "升級") => {
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: new RegExp(`^${skill}`) }))
  fireEvent.click(within(cardOf(skill)).getByRole("button", { name: seal }))
}

const settle = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })

// 規格「Learning updates the job detail」：學技能成功後重讀職業清單
test("LearningReloadsJobs", async () => {
  const api = createCharacterApi({ learnSkill: vi.fn().mockResolvedValue(upgraded(7)) })
  await openSkills(api)

  pressSeal("爆氣")
  await settle()

  expect(api.getJobs).toHaveBeenCalledTimes(2)
})

// 規格「Upgrade with the current job」
test("UpgradeShowsUpgradedPopup", async () => {
  const api = createCharacterApi({ learnSkill: vi.fn().mockResolvedValue(upgraded(7)) })
  await openSkills(api)

  pressSeal("爆氣")
  await settle()

  const popup = screen.getByRole("dialog", { name: "升級成功" })
  expect(within(popup).getByLabelText("Lv 6 → Lv 7 / 10")).toBeInTheDocument()
  expect(popup).not.toHaveTextContent("精通")
  // 規格「The upgrade popup compares the two levels」
  expect(within(popup).getByTestId("skill-effect")).toHaveTextContent(
    /^自己物理傷害 \+6% → \+7%，3 回合$/,
  )
  expect(cardOf("爆氣")).toHaveTextContent("Lv 7/10")
  expect(api.learnSkill).toHaveBeenCalledWith("skill-1")
})

// 規格「Learning a new skill」
test("LearnShowsLearnedPopup", async () => {
  const unlearned = warriorJob().skills[3]
  const learnable = {
    ...unlearned,
    prerequisite: null,
    next: { ...unlearned.next!, canLearn: true, enoughMoney: true },
  }
  const learned = { ...unlearned, level: 1, rows: unlearned.next!.rows }
  const api = createCharacterApi({
    getSkills: vi.fn().mockResolvedValue(overviewWith([warriorJob({ skills: [learnable] })])),
    learnSkill: vi.fn().mockResolvedValue(overviewWith([warriorJob({ skills: [learned] })])),
  })
  await openSkills(api)

  pressSeal("嗜血", "學習")
  await settle()

  expect(
    within(screen.getByRole("dialog", { name: "習得成功" })).getByLabelText("Lv 1 / 10"),
  ).toBeInTheDocument()
})

// 升到滿級多一個「精通」章
test("UpgradeToMaxShowsMasterSeal", async () => {
  const api = createCharacterApi({
    getSkills: vi
      .fn()
      .mockResolvedValue(overviewWith([warriorJob({ skills: [learnableSkill({ level: 9 })] })])),
    learnSkill: vi.fn().mockResolvedValue(upgraded(10)),
  })
  await openSkills(api)

  pressSeal("爆氣")
  await settle()

  expect(screen.getByRole("dialog", { name: "升級成功" })).toHaveTextContent("精通")
})

// 規格「Learning from the skills page」：學過的技能在任何職業都能升級，請求只帶技能
test("PreviousJobSendsOnlyTheSkill", async () => {
  const api = createCharacterApi({ learnSkill: vi.fn().mockResolvedValue(overviewWith()) })
  await openSkills(api)
  fireEvent.click(switcher())
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /術士/ }))

  pressSeal("魔力增幅")
  await settle()

  expect(api.learnSkill).toHaveBeenCalledWith("skill-11")
})

// 成功後停在同一職業、同一張卡展開
test("SuccessKeepsJobAndCard", async () => {
  const after = overviewWith([
    warriorJob(),
    sorcererJob({
      skills: [learnableSkill({ id: "skill-11", name: "魔力增幅", level: 4 })],
    }),
  ])
  const api = createCharacterApi({ learnSkill: vi.fn().mockResolvedValue(after) })
  await openSkills(api)
  fireEvent.click(switcher())
  fireEvent.click(within(skillsPanel()).getByRole("button", { name: /術士/ }))

  pressSeal("魔力增幅")
  await settle()
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "升級成功" })).getByRole("button", { name: "確定" }),
  )
  await settle()

  expect(switcher()).toHaveTextContent("術士")
  expect(switcher()).not.toHaveTextContent("技能點")
  expect(within(skillsPanel()).getByRole("button", { name: /^魔力增幅/ })).toHaveAttribute(
    "aria-expanded",
    "true",
  )
  expect(cardOf("魔力增幅")).toHaveTextContent("Lv 4/10")
  expect(screen.queryByRole("dialog")).toBeNull()
})

// 成功後重讀角色：錢袋換新、交出角色
test("SuccessUpdatesWalletAndCharacter", async () => {
  const poorer = { ...warrior, money: 101_400 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(warrior).mockResolvedValueOnce(poorer)
  const onCharacterChange = vi.fn()
  await renderCharacter({
    api: createCharacterApi({ getMyCharacter, learnSkill: vi.fn().mockResolvedValue(upgraded(7)) }),
    onCharacterChange,
  })
  fireEvent.click(screen.getByRole("tab", { name: "技能" }))

  pressSeal("爆氣")
  await settle()

  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("101,400")
  expect(onCharacterChange).toHaveBeenLastCalledWith(poorer)
})

// 學習成功但重讀角色失敗：照樣跳成功彈窗，錢袋留著舊的，不交出角色
test("SuccessKeepsWalletWhenCharacterReloadFails", async () => {
  const getMyCharacter = vi
    .fn()
    .mockResolvedValueOnce(warrior)
    .mockRejectedValueOnce(new TypeError("fetch failed"))
  const onCharacterChange = vi.fn()
  await renderCharacter({
    api: createCharacterApi({ getMyCharacter, learnSkill: vi.fn().mockResolvedValue(upgraded(7)) }),
    onCharacterChange,
  })
  fireEvent.click(screen.getByRole("tab", { name: "技能" }))

  pressSeal("爆氣")
  await settle()

  expect(screen.getByRole("dialog", { name: "升級成功" })).toBeInTheDocument()
  expect(screen.queryByRole("alertdialog")).toBeNull()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("128,400")
  expect(onCharacterChange).toHaveBeenCalledTimes(1)
})

// 規格「Server rejection」：失敗彈窗寫原因，畫面不變
test("RejectionShowsReasonText", async () => {
  const api = createCharacterApi({
    learnSkill: vi.fn().mockRejectedValue(new ApiError(400, ["NOT_ENOUGH_MONEY"])),
  })
  await openSkills(api)

  pressSeal("爆氣")
  await settle()

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("金錢不足")
  expect(cardOf("爆氣")).toHaveTextContent("Lv 6/10")
  expect(screen.queryByRole("dialog", { name: "升級成功" })).toBeNull()
})

// 規格 action-feedback「Money is reloaded after NOT_ENOUGH_MONEY」：拒絕後金錢換成重讀的值
test("CharacterScreen_LearningWithoutEnoughMoneyReloadsTheMoney", async () => {
  const spentElsewhere = { ...warrior, money: 800 }
  const getMyCharacter = vi.fn().mockResolvedValueOnce(warrior).mockResolvedValue(spentElsewhere)
  const onCharacterChange = vi.fn()
  await renderCharacter({
    api: createCharacterApi({
      getMyCharacter,
      learnSkill: vi.fn().mockRejectedValue(new ApiError(400, ["NOT_ENOUGH_MONEY"])),
    }),
    onCharacterChange,
  })
  fireEvent.click(screen.getByRole("tab", { name: "技能" }))

  pressSeal("爆氣")
  await settle()

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("金錢不足")
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("800")
  expect(onCharacterChange).toHaveBeenLastCalledWith(spentElsewhere)
})

// 沒連到伺服器：連線失敗
test("NetworkFailureShowsConnectionFailed", async () => {
  await openSkills(
    createCharacterApi({ learnSkill: vi.fn().mockRejectedValue(new TypeError("fetch failed")) }),
  )

  pressSeal("爆氣")
  await settle()

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("連線失敗")
})

// 等待中擋住點擊，不會送第二次
test("WaitingBlocksSecondPress", async () => {
  const api = createCharacterApi({ learnSkill: vi.fn(() => new Promise<never>(() => {})) })
  await openSkills(api)

  pressSeal("爆氣")
  fireEvent.click(within(cardOf("爆氣")).getByRole("button", { name: "升級" }))
  await settle()

  expect(api.learnSkill).toHaveBeenCalledTimes(1)
  expect(document.querySelector(".action-wait__plate")).not.toBeNull()
})
