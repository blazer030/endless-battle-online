import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import jobScenePlaceholder from "../../assets/placeholders/job-scenes.svg"
import jobBackgroundPlaceholder from "../../assets/placeholders/job-backgrounds.svg"
import skillPlaceholder from "../../assets/placeholders/skills.svg"
import manifestJson from "../../assets/content-manifest.json"
import { makeCharacter, makeInventory, makeItem, makeJobChoice } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { CharacterScreen, type CharacterScreenApi } from "./CharacterScreen"
import { BuffVo } from "../../game/buffs"
import { InnVo } from "../../game/inn"
import { SkillOverviewVo } from "../../game/skillOverview"
import {
  at,
  attackElixir,
  createCharacterApi,
  burstChoiceSkill,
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
  height?: number
  // 網址帶 ?debug（能力頁才有「明細」入口）
  debug?: boolean
}

const renderCharacter = async ({
  api = createCharacterApi(),
  onBack = vi.fn(),
  onCharacterChange = vi.fn(),
  onSignOut = vi.fn(),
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
        onBack={onBack}
        onSignOut={onSignOut}
      />
    </StageContext>,
  )
  await flush()
  return { api, onBack, onCharacterChange, onSignOut }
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

const jobIconsIn = (root: Element) => root.querySelectorAll('[data-asset^="job-icons/"]')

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

// ── 職業列表 ──
const jobsList = () => screen.getByRole("region", { name: "職業列表" })
const jobRowsIn = (region: HTMLElement) =>
  within(within(region).getByRole("list", { name: "職業" })).queryAllByRole("listitem")
const openJobs = () => fireEvent.click(within(card()).getByRole("button", { name: "轉職" }))

// 規格「Registration card and portrait」：「轉職」打開職業列表，停在目前職業的 Class
test("JobChangeOpensTheJobList", async () => {
  await renderCharacter()

  openJobs()

  const list = jobsList()
  expect(list).toHaveTextContent("CLASS I・見習")
  expect(jobRowsIn(list)).toHaveLength(4)
  expect(within(list).getByRole("button", { name: "戰士" })).toHaveTextContent("現職")
  expect(within(list).getByRole("button", { name: "Class I" })).toHaveAttribute(
    "aria-pressed",
    "true",
  )
})

// 規格「Opens on the current tier」
test("OpensOnTheCurrentTier", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getMyCharacter: vi.fn().mockResolvedValue({ ...warrior, jobId: "job-10", jobName: "劍士" }),
      getJobs: vi
        .fn()
        .mockResolvedValue(jobChoices({ current: "job-10", proficiency: { "job-6": 19_000 } })),
    }),
  })

  openJobs()

  const list = jobsList()
  expect(list).toHaveTextContent("CLASS II・正式")
  expect(jobRowsIn(list)).toHaveLength(8)
  expect(within(list).getByRole("button", { name: "劍士" })).toHaveTextContent("現職")
})

// 列表「角色」關掉，回到角色頁
test("BackClosesTheJobList", async () => {
  await renderCharacter()
  openJobs()

  fireEvent.click(within(jobsList()).getByRole("button", { name: "角色" }))

  expect(screen.queryByRole("region", { name: "職業列表" })).toBeNull()
})

// 規格「Higher tiers are not open yet」
test("HigherTierShowsComingSoon", async () => {
  await renderCharacter()
  openJobs()

  fireEvent.click(within(jobsList()).getByRole("button", { name: "Class III（敬請期待）" }))

  expect(jobsList()).toHaveTextContent("敬請期待")
  expect(jobsList()).toHaveTextContent("更高階的職業會在之後的版本開放")
  expect(within(jobsList()).queryByRole("list", { name: "職業" })).toBeNull()
})

// 規格「Locked Class II job」：戰士熟練度 Lv 2
test("LockedRowShowsConditionsNotMetAndChips", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getMyCharacter: vi.fn().mockResolvedValue({ ...warrior, level: 120 }),
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 10_000 } })),
    }),
  })
  openJobs()

  fireEvent.click(within(jobsList()).getByRole("button", { name: "Class II" }))

  const berserker = within(jobsList()).getByRole("button", { name: "劍士" })
  expect(berserker).toHaveTextContent("條件未達")
  expect(berserker).toHaveTextContent("戰士 Lv 3")
  expect(berserker).toHaveTextContent("熟練 Lv 0")
  expect(berserker).toHaveClass("job-row--locked")
})

// 規格「Two unmet proficiency requirements」：要術士 Lv 3 與戰士 Lv 3 的職業（測試資料，正式內容沒有）
test("RowWithTwoUnmetRequirementsShowsTwoChips", async () => {
  const dual = makeJobChoice({
    id: "job-dual",
    name: "魔劍士",
    tier: 2,
    parentId: "job-7",
    parentName: "術士",
    proficiencyRequirements: [
      { jobId: "job-7", name: "術士", level: 3, currentLevel: 0, met: false },
      { jobId: "job-6", name: "戰士", level: 3, currentLevel: 0, met: false },
    ],
    eligible: false,
  })
  await renderCharacter({
    api: createCharacterApi({ getJobs: vi.fn().mockResolvedValue([...jobChoices(), dual]) }),
  })
  openJobs()

  fireEvent.click(within(jobsList()).getByRole("button", { name: "Class II" }))

  const chips = within(jobsList())
    .getByRole("button", { name: "魔劍士" })
    .querySelectorAll(".job-row__chip")
  expect([...chips].map((chip) => chip.textContent)).toEqual(["術士 Lv 3", "戰士 Lv 3"])
})

// 規格「A row at level 5」：沒有數字
test("RowAtLevelFiveShowsLvMax", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 50_000 } })),
    }),
  })
  openJobs()

  const row = within(jobsList()).getByRole("button", { name: "戰士" })
  expect(row.querySelector(".job-row__proficiency")).toHaveTextContent(/^熟練 Lv Max$/)
  expect(row.querySelector(".job-bar--max")).not.toBeNull()
})

// 關掉再打開時重新停在目前職業的 Class
test("ReopenStartsOnTheCurrentTier", async () => {
  await renderCharacter()
  openJobs()
  fireEvent.click(within(jobsList()).getByRole("button", { name: "Class II" }))
  fireEvent.click(within(jobsList()).getByRole("button", { name: "角色" }))

  openJobs()

  expect(jobsList()).toHaveTextContent("CLASS I・見習")
})

// ── 職業詳細 ──
const jobDetailRegion = () => screen.getByRole("region", { name: "職業詳細" })
const openDetailOf = (name: string, tab?: string) => {
  openJobs()
  if (tab !== undefined) fireEvent.click(within(jobsList()).getByRole("button", { name: tab }))
  fireEvent.click(within(jobsList()).getByRole("button", { name }))
}
// 「轉職」鈕下面列的
const unmetTextsIn = (detail: HTMLElement) =>
  within(within(detail).getByRole("list", { name: "未達成的條件" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent)

const conditionTextsIn = (detail: HTMLElement) =>
  within(within(detail).getByRole("list", { name: "轉職條件" }))
    .getAllByRole("listitem")
    .map((item) => item.textContent)
// 「前一階職業」那一行下面的列
const previousJobNamesIn = (detail: HTMLElement) =>
  [...detail.querySelectorAll(".job-detail__previous ~ .job-row")].map((row) =>
    row.getAttribute("aria-label"),
  )

const youngWarriorApi = () =>
  createCharacterApi({
    getMyCharacter: vi.fn().mockResolvedValue({ ...warrior, level: 120 }),
    getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 10_000 } })),
  })

// 規格「Current job」
test("CurrentJobDetailCannotChange", async () => {
  await renderCharacter()

  openDetailOf("戰士")

  const detail = jobDetailRegion()
  expect(screen.queryByRole("region", { name: "職業列表" })).toBeNull()
  expect(within(detail).getByRole("button", { name: "目前職業" })).toBeDisabled()
  expect(detail).toHaveTextContent("進階路線")
  expect(within(detail).getByRole("button", { name: "劍士" })).toBeInTheDocument()
  expect(within(detail).getByRole("button", { name: "騎士" })).toBeInTheDocument()
  expect(detail).toHaveTextContent("Class I 見習")
  expect(detail.querySelector(".job-detail__proficiency")).toHaveTextContent(
    "熟練度 Lv 02,450 / 4,000",
  )
})

// 規格「Locked advanced job」
test("LockedAdvancedDetailListsUnmetConditions", async () => {
  await renderCharacter({ api: youngWarriorApi() })

  openDetailOf("劍士", "Class II")

  const detail = jobDetailRegion()
  expect(within(detail).getByRole("button", { name: "轉職" })).toBeDisabled()
  expect(unmetTextsIn(detail)).toEqual(["✕戰士熟練度 Lv 3目前 Lv 2"])
  expect(conditionTextsIn(detail)).toEqual(["✕戰士熟練度 Lv 3目前 Lv 2"])
  expect(detail).toHaveTextContent("前一階職業")
  expect(within(detail).getByRole("button", { name: "戰士" })).toBeInTheDocument()
})

// 規格「A met requirement at level 5」：條件寫數字，角色自己的等級寫 Lv Max
test("MetRequirementAtLevelFiveShowsLvMax", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 50_000 } })),
    }),
  })

  openDetailOf("騎士", "Class II")

  expect(conditionTextsIn(jobDetailRegion())).toEqual(["✓戰士熟練度 Lv 3目前 Lv Max"])
})

// 規格「Two requirements, one met」（測試資料，正式內容沒有）
test("TwoRequirementsOneMet", async () => {
  const dual = makeJobChoice({
    id: "job-dual",
    name: "魔劍士",
    tier: 2,
    parentId: "job-7",
    parentName: "術士",
    proficiencyRequirements: [
      { jobId: "job-7", name: "術士", level: 3, currentLevel: 0, met: false },
      { jobId: "job-6", name: "戰士", level: 3, currentLevel: 3, met: true },
    ],
    eligible: false,
  })
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi
        .fn()
        .mockResolvedValue([...jobChoices({ proficiency: { "job-6": 19_000 } }), dual]),
    }),
  })

  openDetailOf("魔劍士", "Class II")

  const detail = jobDetailRegion()
  expect(conditionTextsIn(detail)).toEqual([
    "✕術士熟練度 Lv 3目前 Lv 0",
    "✓戰士熟練度 Lv 3目前 Lv 3",
  ])
  expect(within(detail).getByRole("button", { name: "轉職" })).toBeDisabled()
  expect(unmetTextsIn(detail)).toEqual(["✕術士熟練度 Lv 3目前 Lv 0"])
  expect(previousJobNamesIn(detail)).toEqual(["術士", "戰士"])

  fireEvent.click(within(detail).getByRole("button", { name: "戰士" }))
  expect(jobDetailRegion()).toHaveTextContent("Class I 見習")
})

// 正式內容的元素劍士（job-18）：上一階戰士，要戰士 Lv 3 與術士 Lv 3
const elementalSwordsman = (warriorLevel: number, sorcererLevel: number, current = false) =>
  makeJobChoice({
    id: "job-18",
    name: "元素劍士",
    tier: 2,
    parentId: "job-6",
    parentName: "戰士",
    proficiencyRequirements: [
      {
        jobId: "job-6",
        name: "戰士",
        level: 3,
        currentLevel: warriorLevel,
        met: warriorLevel >= 3,
      },
      {
        jobId: "job-7",
        name: "術士",
        level: 3,
        currentLevel: sorcererLevel,
        met: sorcererLevel >= 3,
      },
    ],
    current,
    eligible: !current && warriorLevel >= 3 && sorcererLevel >= 3,
  })

// 規格 character-screen「Job without a portrait」「Row of a job without a portrait」「Detail of a job without a portrait」：
// 圖到之前立繪的位置只寫立繪待補，清單的場景、詳細的背景是佔位圖，印章沿用戰士的
test("ElementalSwordsmanWithoutImagesShowsPlaceholdersAndTheWarriorSeal", async () => {
  // 不靠真實清單有沒有 job-18 的圖：先拿掉這些項目，測完放回
  const assets: Record<string, unknown> = manifestJson.assets
  const keys = [
    "portraits/job-18-male",
    "portraits/job-18-female",
    "job-scenes/job-18",
    "job-backgrounds/job-18",
  ]
  const removed = keys.map((key) => [key, assets[key]] as const)
  for (const key of keys) delete assets[key]
  try {
    await renderCharacter({
      api: createCharacterApi({
        getMyCharacter: vi
          .fn()
          .mockResolvedValue({ ...warrior, jobId: "job-18", jobName: "元素劍士" }),
        getJobs: vi
          .fn()
          .mockResolvedValue([
            ...jobChoices({ current: "job-18", proficiency: { "job-6": 19_000, "job-7": 19_000 } }),
            elementalSwordsman(3, 3, true),
          ]),
      }),
    })

    const portrait = document.querySelector(".character__portrait")!
    expect(portrait).toHaveTextContent("立繪待補")
    expect(portrait.querySelector("img")).toBeNull()
    openJobs()
    fireEvent.click(within(jobsList()).getByRole("button", { name: "Class II" }))
    const row = within(jobsList()).getByRole("button", { name: "元素劍士" })
    expect(row.querySelector('img[data-asset="job-scenes/job-18"]')).toHaveAttribute(
      "src",
      jobScenePlaceholder,
    )
    expect(row).toHaveTextContent("立繪待補")
    expect(row.querySelector(".job-row__bust img")).toBeNull()
    expect(jobIconsIn(row)).toHaveLength(0)
    fireEvent.click(row)
    const detail = jobDetailRegion()
    expect(detail.querySelector('img[data-asset="job-backgrounds/job-18"]')).toHaveAttribute(
      "src",
      jobBackgroundPlaceholder,
    )
    expect(detail.querySelector(".job-detail__seal img")).toHaveAttribute(
      "data-asset",
      "job-seals/job-6",
    )
  } finally {
    for (const [key, entry] of removed) if (entry !== undefined) assets[key] = entry
  }
})

// 規格 character-screen「Two requirements, one met」：戰士 Lv 3、術士 Lv 0 → 一勾一叉、鈕下只列沒達成的、前一階職業是戰士與術士
test("ElementalSwordsmanDetailListsBothConditions", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi
        .fn()
        .mockResolvedValue([
          ...jobChoices({ proficiency: { "job-6": 19_000 } }),
          elementalSwordsman(3, 0),
        ]),
    }),
  })

  openDetailOf("元素劍士", "Class II")

  const detail = jobDetailRegion()
  expect(conditionTextsIn(detail)).toEqual([
    "✓戰士熟練度 Lv 3目前 Lv 3",
    "✕術士熟練度 Lv 3目前 Lv 0",
  ])
  expect(within(detail).getByRole("button", { name: "轉職" })).toBeDisabled()
  expect(unmetTextsIn(detail)).toEqual(["✕術士熟練度 Lv 3目前 Lv 0"])
  expect(detail).toHaveTextContent("前一階職業")
  expect(previousJobNamesIn(detail)).toEqual(["戰士", "術士"])
})

// 規格 character-screen「A job reached from two first-tier jobs is on both routes」「A job with two previous-tier jobs」：兩邊各一列，元素劍士的前一階職業是戰士與術士
test("ElementalSwordsmanIsOnTheWarriorAndSorcererRoutes", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue([...jobChoices(), elementalSwordsman(0, 0)]),
    }),
  })

  openDetailOf("戰士")
  expect(within(jobDetailRegion()).getAllByRole("button", { name: "元素劍士" })).toHaveLength(1)
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "職業列表" }))
  fireEvent.click(within(jobsList()).getByRole("button", { name: "術士" }))
  const sorcererRoute = within(jobDetailRegion()).getAllByRole("button", { name: "元素劍士" })
  expect(sorcererRoute).toHaveLength(1)

  fireEvent.click(sorcererRoute[0]!)
  const detail = jobDetailRegion()
  expect(detail).toHaveTextContent("前一階職業")
  expect(previousJobNamesIn(detail)).toEqual(["戰士", "術士"])
})

// 正式內容的咒術師（job-19）：上一階術士，要術士 Lv 3 與盜賊 Lv 3
const hexer = (sorcererLevel: number, thiefLevel: number, current = false) =>
  makeJobChoice({
    id: "job-19",
    name: "咒術師",
    tier: 2,
    parentId: "job-7",
    parentName: "術士",
    proficiencyRequirements: [
      {
        jobId: "job-7",
        name: "術士",
        level: 3,
        currentLevel: sorcererLevel,
        met: sorcererLevel >= 3,
      },
      { jobId: "job-8", name: "盜賊", level: 3, currentLevel: thiefLevel, met: thiefLevel >= 3 },
    ],
    current,
    eligible: !current && sorcererLevel >= 3 && thiefLevel >= 3,
  })

// 規格 character-screen「Job without a portrait」「Row of a job without a portrait」「Detail of a job without a portrait」：
// 圖到之前立繪的位置只寫立繪待補，清單的場景、詳細的背景是佔位圖，印章沿用術士的
test("HexerWithoutImagesShowsPlaceholdersAndTheWarlockSeal", async () => {
  // 不靠真實清單有沒有 job-19 的圖：先拿掉這些項目，測完放回
  const assets: Record<string, unknown> = manifestJson.assets
  const keys = [
    "portraits/job-19-male",
    "portraits/job-19-female",
    "job-scenes/job-19",
    "job-backgrounds/job-19",
  ]
  const removed = keys.map((key) => [key, assets[key]] as const)
  for (const key of keys) delete assets[key]
  try {
    await renderCharacter({
      api: createCharacterApi({
        getMyCharacter: vi
          .fn()
          .mockResolvedValue({ ...warrior, jobId: "job-19", jobName: "咒術師" }),
        getJobs: vi
          .fn()
          .mockResolvedValue([
            ...jobChoices({ current: "job-19", proficiency: { "job-7": 19_000, "job-8": 19_000 } }),
            hexer(3, 3, true),
          ]),
      }),
    })

    const portrait = document.querySelector(".character__portrait")!
    expect(portrait).toHaveTextContent("立繪待補")
    expect(portrait.querySelector("img")).toBeNull()
    openJobs()
    fireEvent.click(within(jobsList()).getByRole("button", { name: "Class II" }))
    const row = within(jobsList()).getByRole("button", { name: "咒術師" })
    expect(row.querySelector('img[data-asset="job-scenes/job-19"]')).toHaveAttribute(
      "src",
      jobScenePlaceholder,
    )
    expect(row).toHaveTextContent("立繪待補")
    expect(row.querySelector(".job-row__bust img")).toBeNull()
    expect(jobIconsIn(row)).toHaveLength(0)
    fireEvent.click(row)
    const detail = jobDetailRegion()
    expect(detail.querySelector('img[data-asset="job-backgrounds/job-19"]')).toHaveAttribute(
      "src",
      jobBackgroundPlaceholder,
    )
    expect(detail.querySelector(".job-detail__seal img")).toHaveAttribute(
      "data-asset",
      "job-seals/job-7",
    )
  } finally {
    for (const [key, entry] of removed) if (entry !== undefined) assets[key] = entry
  }
})

// 規格 character-screen「A job reached from two first-tier jobs is on both routes」「A job with two previous-tier jobs」：兩邊各一列，咒術師的前一階職業是術士與盜賊
test("HexerIsOnTheSorcererAndThiefRoutes", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue([...jobChoices(), hexer(0, 0)]),
    }),
  })

  openDetailOf("術士")
  expect(within(jobDetailRegion()).getAllByRole("button", { name: "咒術師" })).toHaveLength(1)
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "職業列表" }))
  fireEvent.click(within(jobsList()).getByRole("button", { name: "盜賊" }))
  const thiefRoute = within(jobDetailRegion()).getAllByRole("button", { name: "咒術師" })
  expect(thiefRoute).toHaveLength(1)

  fireEvent.click(thiefRoute[0]!)
  const detail = jobDetailRegion()
  expect(detail).toHaveTextContent("前一階職業")
  expect(previousJobNamesIn(detail)).toEqual(["術士", "盜賊"])
})

// 規格 character-screen「A job reached from two first-tier jobs is on both routes」「A job with two previous-tier jobs」：兩邊各一列，馴獸師的前一階職業是樂手與盜賊
test("TamerIsOnTheMinstrelAndThiefRoutes", async () => {
  await renderCharacter({
    api: createCharacterApi({ getJobs: vi.fn().mockResolvedValue(jobChoices()) }),
  })

  openDetailOf("樂手")
  expect(within(jobDetailRegion()).getAllByRole("button", { name: "馴獸師" })).toHaveLength(1)
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "職業列表" }))
  fireEvent.click(within(jobsList()).getByRole("button", { name: "盜賊" }))
  const thiefRoute = within(jobDetailRegion()).getAllByRole("button", { name: "馴獸師" })
  expect(thiefRoute).toHaveLength(1)

  fireEvent.click(thiefRoute[0]!)
  const detail = jobDetailRegion()
  expect(detail).toHaveTextContent("前一階職業")
  expect(previousJobNamesIn(detail)).toEqual(["樂手", "盜賊"])
})

// 規格「Detail proficiency at level 5」：沒有數字、整條金色
test("DetailProficiencyAtLevelFive", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ proficiency: { "job-6": 50_000 } })),
    }),
  })

  openDetailOf("戰士")

  const detail = jobDetailRegion()
  expect(detail.querySelector(".job-detail__proficiency")).toHaveTextContent(/^熟練度 Lv Max$/)
  expect(detail.querySelector(".job-bar--max")).not.toBeNull()
})

// 鐵壁：五級，Lv 5 多一條效果；沒有第一行
const ironWall = (level: number) =>
  burstChoiceSkill({
    id: "skill-702",
    name: "鐵壁",
    slotType: "Passive",
    maxLevel: 5,
    level,
    levels: [-2, -3, -4, -6, -8].map((percent, index) => ({
      level: index + 1,
      rows: [
        { kind: "Trigger", text: "常駐" },
        { kind: "Effect", text: `受到的物理傷害 ${percent}%` },
        ...(index === 4
          ? [{ kind: "Effect" as const, text: "HP 低於 30% 時 受到的物理傷害 -8%" }]
          : []),
      ],
    })),
  })
const openIronWall = async (level: number) => {
  const skills = { "job-6": [ironWall(level)] }
  await renderCharacter({
    api: createCharacterApi({ getJobs: vi.fn().mockResolvedValue(jobChoices({ skills })) }),
  })
  openDetailOf("戰士")
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "鐵壁" }))
}
const levelSlider = () => within(jobDetailRegion()).getByRole("slider", { name: "鐵壁等級" })
const effectLines = () =>
  within(jobDetailRegion())
    .getAllByTestId("skill-effect")
    .map((line) => line.textContent)

// 規格「Skill levels」
test("JobDetail_SliderStartsOnTheCurrentLevel", async () => {
  await openIronWall(4)

  expect(levelSlider()).toHaveValue("4")
  expect(levelSlider()).toHaveAttribute("aria-valuetext", "Lv 4 / 5")
  expect(effectLines()).toEqual(["受到的物理傷害 -6%"])
  const numbers = within(jobDetailRegion()).getByTestId("level-numbers")
  expect([...numbers.children].map((number) => number.textContent)).toEqual(["1", "5"])
  const dots = within(jobDetailRegion()).getAllByTestId("level-dot")
  expect(dots.map((dot) => dot.dataset.milestone !== undefined)).toEqual([
    false,
    false,
    false,
    false,
    true,
  ])
})

// 規格「Moving the slider」；收合再展開回到目前等級
test("JobDetail_MovingTheSlider", async () => {
  await openIronWall(4)

  fireEvent.change(levelSlider(), { target: { value: "5" } })

  expect(levelSlider()).toHaveAttribute("aria-valuetext", "Lv 5 / 5")
  expect(effectLines()).toEqual(["受到的物理傷害 -8%", "新HP 低於 30% 時 受到的物理傷害 -8%"])

  const toggle = within(jobDetailRegion()).getByRole("button", { name: "鐵壁" })
  fireEvent.click(toggle)
  fireEvent.click(toggle)
  expect(levelSlider()).toHaveValue("4")
})

// 規格「A skill not learned starts on level 1」
test("JobDetail_AnUnlearnedSkillStartsOnLevelOne", async () => {
  await openIronWall(0)

  expect(levelSlider()).toHaveValue("1")
  expect(effectLines()).toEqual(["受到的物理傷害 -2%"])
})

// 存的等級比上限高（內容調低過上限）：停在最高級，列最高級的效果
test("JobDetail_ALevelAboveTheMaximumStartsOnTheLastLevel", async () => {
  await openIronWall(6)

  expect(levelSlider()).toHaveAttribute("aria-valuetext", "Lv 5 / 5")
  expect(effectLines()[0]).toBe("受到的物理傷害 -8%")
})

// 只有一級的技能沒有等級條
test("JobDetail_AOneLevelSkillHasNoSlider", async () => {
  const oneLevel = { ...ironWall(1), maxLevel: 1, levels: ironWall(1).levels.slice(0, 1) }
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(jobChoices({ skills: { "job-6": [oneLevel] } })),
    }),
  })
  openDetailOf("戰士")
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "鐵壁" }))

  expect(within(jobDetailRegion()).queryByRole("slider")).toBeNull()
  expect(effectLines()).toEqual(["受到的物理傷害 -2%"])
})

// 「職業列表」回到列表，停在該職業的 Class
test("BackFromDetailReturnsToTheJobsTier", async () => {
  await renderCharacter()
  openDetailOf("戰士")
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "劍士" }))

  expect(jobDetailRegion()).toHaveTextContent("Class II 正式")
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "職業列表" }))

  expect(screen.queryByRole("region", { name: "職業詳細" })).toBeNull()
  expect(jobsList()).toHaveTextContent("CLASS II・正式")
})

// 規格「Learning updates the job detail」
test("LearningUpdatesTheJobDetail", async () => {
  const getJobs = vi
    .fn()
    .mockResolvedValueOnce(jobChoices())
    .mockResolvedValueOnce(jobChoices({ skills: { "job-6": [burstChoiceSkill({ level: 7 })] } }))
  const api = createCharacterApi({ getJobs, learnSkill: vi.fn().mockResolvedValue(upgraded(7)) })
  await openSkills(api)
  pressSeal("爆氣")
  await settle()
  fireEvent.click(
    within(screen.getByRole("dialog", { name: "升級成功" })).getByRole("button", { name: "確定" }),
  )
  await settle()

  openDetailOf("戰士")

  expect(within(jobDetailRegion()).getByRole("button", { name: "爆氣" })).toHaveTextContent(
    "Lv 7 / 10",
  )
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

// ── 轉職 ──
const berserkerCharacter = { ...warrior, jobId: "job-10", jobName: "劍士" }
const readyWarriorApi = (overrides: Partial<CharacterScreenApi> = {}) =>
  createCharacterApi({
    getJobs: vi
      .fn()
      .mockResolvedValueOnce(jobChoices({ proficiency: { "job-6": 19_000 } }))
      .mockResolvedValue(jobChoices({ current: "job-10", proficiency: { "job-6": 19_000 } })),
    changeJob: vi.fn().mockResolvedValue(berserkerCharacter),
    ...overrides,
  })
const pressJobChange = () =>
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "轉職" }))

// 規格「Successful change」
test("JobChangeSuccessShowsPopupAndNewJob", async () => {
  const { api, onCharacterChange } = await renderCharacter({ api: readyWarriorApi() })
  openDetailOf("劍士", "Class II")

  pressJobChange()
  await settle()

  expect(api.changeJob).toHaveBeenCalledWith("job-10")
  const popup = screen.getByRole("dialog", { name: "轉職成功" })
  expect(popup).toHaveTextContent("劍士")
  expect(popup).toHaveTextContent("Swordsman")
  expect(popup).toHaveTextContent("Class II・正式")
  expect(popup.querySelector('img[data-asset="portraits/job-10-male"]')).not.toBeNull()
  expect(jobIconsIn(popup)).toHaveLength(0)
  expect(within(jobDetailRegion()).getByRole("button", { name: "目前職業" })).toBeDisabled()
  expect(within(card()).getByText("劍士")).toBeInTheDocument()
  expect(onCharacterChange).toHaveBeenLastCalledWith(berserkerCharacter)
  expect(api.getSkills).toHaveBeenCalledTimes(2)
  expect(api.getJobs).toHaveBeenCalledTimes(2)

  fireEvent.click(within(popup).getByRole("button", { name: "確定" }))
  await settle()
  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: "職業列表" }))
  fireEvent.click(within(jobsList()).getByRole("button", { name: "角色" }))

  expect(screen.queryByRole("dialog", { name: "轉職成功" })).toBeNull()
  expect(within(card()).getByText("劍士")).toBeInTheDocument()
})

// 清單沒有新職業的立繪時，轉職成功彈窗的場景前面只有立繪待補（先從清單拿掉，測完放回）
test("JobChangePopupWithoutPortraitShowsPlaceholder", async () => {
  const assets: Record<string, unknown> = manifestJson.assets
  const key = "portraits/job-10-male"
  const removed = assets[key]
  delete assets[key]
  try {
    await renderCharacter({ api: readyWarriorApi() })
    openDetailOf("劍士", "Class II")

    pressJobChange()
    await settle()

    const popup = screen.getByRole("dialog", { name: "轉職成功" })
    const scene = popup.querySelector(".job-changed-popup__scene")!
    expect(scene).toHaveTextContent("立繪待補")
    expect(
      [...scene.querySelectorAll("img")].map((image) => image.getAttribute("data-asset")),
    ).toEqual(["job-scenes/job-10"])
    expect(within(popup).getByText("劍士")).toBeInTheDocument()
    expect(jobIconsIn(popup)).toHaveLength(0)
  } finally {
    assets[key] = removed
  }
})

// 重讀技能或職業失敗時留舊的，不跳失敗彈窗
test("JobChangeReloadFailureKeepsOldData", async () => {
  const api = readyWarriorApi()
  const getSkills = vi
    .fn()
    .mockImplementationOnce(api.getSkills)
    .mockRejectedValue(new Error("斷線"))
  const getJobs = vi
    .fn()
    .mockResolvedValueOnce(jobChoices({ proficiency: { "job-6": 19_000 } }))
    .mockRejectedValue(new Error("斷線"))
  await renderCharacter({ api: { ...api, getSkills, getJobs } })
  openDetailOf("劍士", "Class II")

  pressJobChange()
  await settle()

  expect(screen.getByRole("dialog", { name: "轉職成功" })).toBeInTheDocument()
  expect(screen.queryByRole("alertdialog")).toBeNull()
  expect(within(card()).getByText("劍士")).toBeInTheDocument()
  // 職業清單沒重讀成功，也要在本地把目前職業改成新職業，不能再按一次轉職
  expect(within(jobDetailRegion()).getByRole("button", { name: "目前職業" })).toBeDisabled()
})

// 規格「Server rejection」
test("JobChangeRejectionShowsReason", async () => {
  const { onCharacterChange } = await renderCharacter({
    api: readyWarriorApi({
      changeJob: vi.fn().mockRejectedValue(new ApiError(400, ["PROFICIENCY_LEVEL_TOO_LOW:job-6"])),
    }),
  })
  openDetailOf("劍士", "Class II")

  pressJobChange()
  await settle()

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("戰士熟練度未達 Lv 3")
  expect(within(card()).getByText("戰士")).toBeInTheDocument()
  expect(onCharacterChange).toHaveBeenCalledTimes(1)
  expect(screen.queryByRole("dialog", { name: "轉職成功" })).toBeNull()
})

// 規格「No response」
test("JobChangeWithoutResponseShowsConnectionFailed", async () => {
  await renderCharacter({
    api: readyWarriorApi({ changeJob: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })
  openDetailOf("劍士", "Class II")

  pressJobChange()
  await settle()

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("連線失敗")
})

// 等待中擋住第二次按下
test("JobChangeWaitingBlocksSecondPress", async () => {
  const api = readyWarriorApi({ changeJob: vi.fn(() => new Promise<never>(() => {})) })
  await renderCharacter({ api })
  openDetailOf("劍士", "Class II")

  pressJobChange()
  pressJobChange()
  await settle()

  expect(api.changeJob).toHaveBeenCalledTimes(1)
})

// ── 轉職會讓裝備失效時先問（規格「Job change from the job detail」）──
// 戰士裸點力量 412；術士力量 −10% → 371，靴子需求力量 400 就會失效
const heavyBoots = makeItem({
  inventoryId: 21,
  name: "鐵靴",
  category: "Foot",
  requires: { strength: 400, intelligence: 0, agility: 0, spirit: 0 },
})
const wearingBoots = makeInventory([], {
  equipment: [{ slot: "Foot", quantity: 1, item: heavyBoots, active: true }],
})
const sorcererChange = { ...warrior, jobId: "job-7", jobName: "術士" }
const weakeningSorcererApi = (overrides: Partial<CharacterScreenApi> = {}) =>
  createCharacterApi({
    getJobs: vi.fn().mockResolvedValue(
      jobChoices().map((job) =>
        job.id === "job-7"
          ? makeJobChoice({
              ...job,
              bonuses: [{ target: "Strength", kind: "Percent", value: -10 }],
            })
          : job,
      ),
    ),
    getInventory: vi.fn().mockResolvedValue(wearingBoots),
    changeJob: vi.fn().mockResolvedValue(sorcererChange),
    ...overrides,
  })
const inactiveConfirm = () => screen.getByRole("dialog", { name: "裝備會失效" })
const inactiveRows = () =>
  within(inactiveConfirm())
    .getAllByRole("listitem")
    .map((row) => row.textContent)

// 規格「A change that makes equipment inactive asks first」
test("JobChange_AsksFirstWhenEquipmentWouldBecomeInactive", async () => {
  const { api } = await renderCharacter({ api: weakeningSorcererApi() })
  openDetailOf("術士")

  pressJobChange()
  await settle()

  expect(api.getInventory).toHaveBeenCalledTimes(1)
  expect(api.changeJob).not.toHaveBeenCalled()
  expect(within(inactiveConfirm()).getByText("轉職後以下裝備會失效")).toBeInTheDocument()
  expect(within(inactiveConfirm()).getByText("還要轉職成術士嗎？")).toBeInTheDocument()
  expect(inactiveRows()).toEqual(["鐵靴腳部"])
  expect(
    within(inactiveConfirm())
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["取消", "轉職"])
})

// 規格 action-feedback「a chain is listed in slot order」：力量 412 → 371，戒指需求 400 先失效；
// 戒指的敏捷 +5 沒了，靴子需求的敏捷跟著不夠
test("JobChange_AChainIsListedInSlotOrder", async () => {
  const { refineBonus: zero } = makeItem()
  const { agility } = warrior.baseStats
  const ring = makeItem({
    inventoryId: 22,
    name: "力士指環",
    category: "Accessory",
    bonus: { ...zero, agility: 5 },
    requires: { strength: 400, intelligence: 0, agility: 0, spirit: 0 },
  })
  const nimbleBoots = makeItem({
    ...heavyBoots,
    name: "旅人長靴",
    bonus: zero,
    requires: { strength: 0, intelligence: 0, agility: agility + 5, spirit: 0 },
  })
  const wearing = makeInventory([], {
    bonus: { ...zero, agility: 5 },
    equipment: [
      { slot: "Accessory", quantity: 1, item: ring, active: true },
      { slot: "Foot", quantity: 1, item: nimbleBoots, active: true },
    ],
  })
  await renderCharacter({
    api: weakeningSorcererApi({ getInventory: vi.fn().mockResolvedValue(wearing) }),
  })
  openDetailOf("術士")

  pressJobChange()
  await settle()

  expect(inactiveRows()).toEqual(["旅人長靴腳部", "力士指環飾品"])
})

// 規格 action-feedback「Already inactive equipment is not listed」
test("JobChange_AlreadyInactiveEquipmentIsNotAsked", async () => {
  const inactiveBoots = makeInventory([], {
    equipment: [
      {
        slot: "Foot",
        quantity: 1,
        item: { ...heavyBoots, requires: { ...heavyBoots.requires, strength: 900 } },
        active: false,
      },
    ],
  })
  const { api } = await renderCharacter({
    api: weakeningSorcererApi({ getInventory: vi.fn().mockResolvedValue(inactiveBoots) }),
  })
  openDetailOf("術士")

  pressJobChange()
  await settle()

  expect(screen.queryByRole("dialog", { name: "裝備會失效" })).toBeNull()
  expect(api.changeJob).toHaveBeenCalledExactlyOnceWith("job-7")
})

// 規格「Confirming goes on to the certificate」
test("JobChange_ConfirmingGoesOnToTheCertificate", async () => {
  const { api } = await renderCharacter({ api: weakeningSorcererApi() })
  openDetailOf("術士")
  pressJobChange()
  await settle()

  fireEvent.click(within(inactiveConfirm()).getByRole("button", { name: "轉職" }))
  await settle()

  expect(api.changeJob).toHaveBeenCalledExactlyOnceWith("job-7")
  const popup = screen.getByRole("dialog", { name: "轉職成功" })
  expect(popup).toHaveTextContent("術士")
  expect(popup).not.toHaveTextContent("鐵靴")
  fireEvent.click(within(popup).getByRole("button", { name: "確定" }))
  await settle()
  expect(screen.queryByRole("dialog")).toBeNull()
})

// 規格「Cancelling keeps the job」
test.each(["取消", "遮罩"])("JobChange_CancellingByThe%sSendsNothing", async (how) => {
  const { api } = await renderCharacter({ api: weakeningSorcererApi() })
  openDetailOf("術士")
  pressJobChange()
  await settle()

  if (how === "取消")
    fireEvent.click(within(inactiveConfirm()).getByRole("button", { name: "取消" }))
  else fireEvent.click(document.querySelector(".popup-scrim")!)
  await settle()

  expect(api.changeJob).not.toHaveBeenCalled()
  expect(screen.queryByRole("dialog", { name: "裝備會失效" })).toBeNull()
  expect(within(jobDetailRegion()).getByRole("button", { name: "轉職" })).toBeEnabled()
})

// 規格「The inventory cannot be loaded」
test("JobChange_InventoryFailureShowsConnectionFailed", async () => {
  const { api } = await renderCharacter({
    api: weakeningSorcererApi({ getInventory: vi.fn().mockRejectedValue(new Error("斷線")) }),
  })
  openDetailOf("術士")

  pressJobChange()
  await settle()

  expect(screen.getByRole("alertdialog", { name: "失敗" })).toHaveTextContent("連線失敗")
  expect(api.changeJob).not.toHaveBeenCalled()
})

// 規格「The detail has no job icon」
test("JobDetailHasNoJobIcon", async () => {
  await renderCharacter()
  openDetailOf("劍士", "Class II")

  const name = jobDetailRegion().querySelector(".job-detail__name")!
  expect(name).toHaveTextContent("劍士")
  expect(name).toHaveTextContent("Class II 正式")
  expect(name.querySelector("img")).toBeNull()
  expect(jobIconsIn(jobDetailRegion())).toHaveLength(0)
})

// 規格「Detail of a job without a portrait」（立繪先從清單拿掉，測完放回）
test("JobDetailWithoutPortraitShowsOnlyThePendingText", async () => {
  const assets: Record<string, unknown> = manifestJson.assets
  const key = "portraits/job-10-male"
  const removed = assets[key]
  delete assets[key]
  try {
    await renderCharacter()
    openDetailOf("劍士", "Class II")

    const top = jobDetailRegion().querySelector(".job-detail__top")!
    expect(top).toHaveTextContent("立繪待補")
    expect(top.querySelector("img")).toBeNull()
  } finally {
    assets[key] = removed
  }
})

// ── 成長與補正卡（規格「Job detail」）──
const growthCard = () => within(jobDetailRegion()).getByRole("group", { name: "成長與補正" })
const bonusCells = () => within(growthCard()).getAllByTestId("job-bonus")

// 規格「Bonuses of 劍士」：固定順序、正負各自的顏色類別；成長從資訊框搬進同一張卡
test("JobDetail_GrowthAndBonusesShareOneCard", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(
        jobChoices().map((job) =>
          job.id === "job-10"
            ? makeJobChoice({
                ...job,
                bonuses: [
                  { target: "Strength", kind: "Percent", value: 15 },
                  { target: "PhysicalCritical", kind: "Percent", value: 15 },
                  { target: "Spirit", kind: "Percent", value: -10 },
                ],
              })
            : job,
        ),
      ),
    }),
  })
  openDetailOf("劍士", "Class II")

  expect(within(growthCard()).getByText("每升一級")).toBeInTheDocument()
  expect(document.querySelector(".job-detail__info")).not.toHaveTextContent("每升一級")
  expect(bonusCells().map((cell) => cell.textContent)).toEqual([
    "力量+15%",
    "精神−10%",
    "物理暴擊+15%",
  ])
  expect(bonusCells().map((cell) => cell.dataset.sign)).toEqual([
    "positive",
    "negative",
    "positive",
  ])
})

// 規格「A job without bonuses」
test("JobDetail_NoBonusShowsNone", async () => {
  await renderCharacter()
  openDetailOf("劍士", "Class II")

  expect(within(growthCard()).queryAllByTestId("job-bonus")).toEqual([])
  expect(within(growthCard()).getByText("無")).toBeInTheDocument()
})

// 規格 job-mastery-rewards「Job detail shows proficiency rewards and the mastery skill」情境「Level 3 of 5」
test("JobDetail_ShowsProficiencyRewardsAndAnUnmasteredMasteryCard", async () => {
  await renderCharacter({
    api: createCharacterApi({
      getJobs: vi.fn().mockResolvedValue(
        jobChoices().map((job) =>
          job.id === "job-10"
            ? makeJobChoice({
                ...job,
                proficiencyLevelBonuses: [1, 2, 3, 4, 5].map((level) => ({
                  target: "Strength" as const,
                  kind: "Flat" as const,
                  value: 10,
                  level,
                  reached: level <= 3,
                })),
                masterySkill: {
                  id: "skill-605",
                  name: "血怒",
                  slotType: "Active",
                  timing: "BeforeAttack",
                  description: "怒氣化為力量",
                  icon: null,
                  rows: [{ kind: "Trigger", text: "機率 100%" }],
                  mastered: false,
                },
              })
            : job,
        ),
      ),
    }),
  })
  openDetailOf("劍士", "Class II")

  const cells = within(jobDetailRegion()).getAllByTestId("proficiency-reward")
  expect(cells.map((cell) => cell.textContent)).toEqual(
    [1, 2, 3, 4, 5].map((level) => `Lv ${level}力量+10`),
  )
  expect(cells.map((cell) => cell.dataset.reached === "true")).toEqual([
    true,
    true,
    true,
    false,
    false,
  ])
  const card = within(jobDetailRegion()).getByRole("group", { name: "奧義 血怒" })
  expect(card).toHaveTextContent("未習得・熟練度 Lv Max")
  expect(within(card).getByTestId("skill-facts")).toHaveTextContent(/^機率 100%$/)
  expect(within(card).queryByRole("button")).toBeNull()
})

// 規格情境「A job without a mastery skill」
test("JobDetail_NoMasteryCardWithoutAMasterySkill", async () => {
  await renderCharacter()
  openDetailOf("劍士", "Class II")

  expect(within(jobDetailRegion()).queryByRole("group", { name: /^奧義/ })).toBeNull()
})

// ── 捲動停在封蠟（規格「Job detail」捲動段落）──
const detailScroll = () => jobDetailRegion().querySelector<HTMLElement>(".job-detail__scroll")!

// 手帳上緣停在 48 之後才捲內容：外層捲超過 482 的部分就是內容捲上去的量
test("JobDetail_ScrollPastTheStopLiftsTheContent", async () => {
  await renderCharacter()
  openDetailOf("戰士")

  detailScroll().scrollTop = 900
  fireEvent.scroll(detailScroll())

  expect(detailScroll().style.getPropertyValue("--lift")).toBe("418px")
})

// 規格「Opening another job's detail SHALL start with the parchment lowered and its content at the top」
test("JobDetail_OpeningAnotherJobStartsAtTheTop", async () => {
  await renderCharacter()
  openDetailOf("戰士")
  detailScroll().scrollTop = 900
  fireEvent.scroll(detailScroll())

  fireEvent.click(within(jobDetailRegion()).getByRole("button", { name: /劍士/ }))

  expect(within(jobDetailRegion()).getByText("Class II", { exact: false })).toBeInTheDocument()
  expect(detailScroll().scrollTop).toBe(0)
  expect(detailScroll().style.getPropertyValue("--lift")).toBe("0px")
})
