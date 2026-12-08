import { fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, expect, test, vi } from "vitest"
import { contentArtCandidates } from "../../render/contentAssets"
import { makeCreationOptions, makePublicJob, makePublicJobs } from "../../test/fixtures"
import { user } from "../../test/user"
import { CreateScreen } from "./CreateScreen"
import { JobBook } from "./JobBook"

const firstTier = makePublicJobs().filter((job) => job.tier === 1)

const renderBook = (page: string, sex: number | null) =>
  render(<JobBook open jobs={firstTier} page={page} sex={sex} onPage={vi.fn()} onPick={vi.fn()} />)

test("JobBook_UsesFemalePortraitWhenSexIsFemale", () => {
  renderBook("job-7", 2)

  expect(screen.getByRole("img", { name: "術士" })).toHaveAttribute(
    "data-asset",
    "portraits/job-7-female",
  )
})

test("JobBook_UsesMalePortraitOtherwise", () => {
  renderBook("job-7", null)

  expect(screen.getByRole("img", { name: "術士" })).toHaveAttribute(
    "data-asset",
    "portraits/job-7-male",
  )
})

test("JobBook_ShowsRoleAndDescription", () => {
  renderBook("job-6", 1)

  const page = screen.getByRole("tabpanel", { name: "戰士" })
  expect(page).toHaveTextContent("近身前排，攻守兼備")
  expect(page).toHaveTextContent("持劍披甲站在最前線，力量與 HP 都長得快，是最穩的物理職業。")
})

// 規格「Growth of 戰士」：六格依 HP、SP、力量、智力、敏捷、精神，兩端相同只寫 +N，主能力力量強調
test("JobBook_GrowthOfWarrior", () => {
  renderBook("job-6", 1)

  const items = within(screen.getByRole("list", { name: "成長" })).getAllByRole("listitem")
  expect(items.map((item) => item.textContent)).toEqual([
    "HP+40～60",
    "SP+2～4",
    "力量+2～3",
    "智力+0～1",
    "敏捷+1",
    "精神+1",
  ])
  expect(items.map((item) => item.classList.contains("job-book-growth--main"))).toEqual([
    false,
    false,
    true,
    false,
    false,
    false,
  ])
})

// 介紹冊讓人大概了解職業特性：只寫入門或前置與描述，不寫最高等級與各級效果
test("JobBook_ListsWarriorSkillsWithPrerequisiteAndDescription", () => {
  renderBook("job-6", 1)

  const list = screen.getByRole("list", { name: "技能" })
  const skills = within(list).getAllByRole("listitem")
  expect(skills).toHaveLength(2)
  expect(skills[0]).toHaveTextContent("爆氣")
  expect(skills[0]).toHaveTextContent("入門")
  expect(skills[0]).toHaveTextContent("爆發體內的鬥氣，接下來幾回合物理傷害提升。")
  expect(skills[1]).toHaveTextContent("防禦心得")
  expect(skills[1]).toHaveTextContent("前置 爆氣 Lv3")
  expect(skills[1]).toHaveTextContent("看準來勢架開攻擊，減輕受到的物理傷害。")
  expect(list).not.toHaveTextContent("最高")
  expect(list).not.toHaveTextContent("的效果")
})

test("JobBook_PickFillsJobRowAndCloses", async () => {
  render(
    <CreateScreen
      api={{ createCharacter: vi.fn(), getMyCharacter: vi.fn() }}
      jobs={makePublicJobs()}
      options={makeCreationOptions()}
      account="newbie"
      onCreated={vi.fn()}
      onLeave={vi.fn()}
    />,
  )
  await user.click(screen.getByRole("button", { name: /^職業/ }))
  expect(screen.getByRole("tabpanel", { name: "戰士" })).toBeInTheDocument()

  await user.click(screen.getByRole("tab", { name: "盜賊" }))
  expect(screen.getByTestId("lise-line")).toHaveTextContent("盜賊總是比怪物先動手呢")
  await user.click(screen.getByRole("button", { name: "就職" }))

  expect(screen.getByRole("button", { name: /^職業/ })).toHaveAccessibleName("職業 盜賊")
  expect(screen.queryByRole("tabpanel")).not.toBeInTheDocument()
  expect(screen.getByTestId("lise-line")).toHaveTextContent("那就寫上「盜賊」囉。")
})

afterEach(() => vi.unstubAllGlobals())

// R2 的圖讀不到時，書籤上的職業圖示要換成佔位圖
// 立繪讀不到 R2 的圖時換成立繪的佔位圖
test("JobBook_PortraitFallsBackToPlaceholder", () => {
  const candidates = contentArtCandidates("portraits", "job-7-female")
  renderBook("job-7", 2)
  const portrait = screen.getByRole("img", { name: "術士" })
  expect(portrait).not.toHaveAttribute("src", candidates.at(-1))

  for (let attempt = 1; attempt < candidates.length; attempt += 1) fireEvent.error(portrait)

  expect(portrait).toHaveAttribute("src", candidates.at(-1))
})

test("JobBook_BookmarkIconFallsBackToPlaceholder", async () => {
  const [remote, placeholder] = contentArtCandidates("job-icons", "job-6")
  vi.stubGlobal(
    "Image",
    class {
      onload: (() => void) | null = null
      onerror: (() => void) | null = null
      set src(url: string) {
        setTimeout(() => (url === remote ? this.onerror?.() : this.onload?.()))
      }
    },
  )

  renderBook("job-6", 1)

  const mark = screen.getByRole("tab", { name: "戰士" })
  await vi.waitFor(() =>
    expect(mark.style.getPropertyValue("--mark-icon")).toBe(`url(${placeholder})`),
  )
})

// 規格「Bonuses of 戰士」：補正在技能之前，照固定順序
test("JobBook_ListsBonusesBeforeTheSkills", () => {
  const warrior = makePublicJob({
    bonuses: [
      { target: "PhysicalArmor", kind: "Percent", value: 10 },
      { target: "Strength", kind: "Percent", value: 10 },
    ],
  })
  render(<JobBook open jobs={[warrior]} page="job-6" sex={1} onPage={vi.fn()} onPick={vi.fn()} />)

  const bonuses = screen.getByRole("list", { name: "補正" })
  expect(
    within(bonuses)
      .getAllByRole("listitem")
      .map((item) => item.textContent),
  ).toEqual(["力量+10%", "物理護甲+10%"])
  const skills = screen.getByRole("list", { name: "技能" })
  expect(bonuses.compareDocumentPosition(skills) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
})

// 規格「A job without bonuses」
test("JobBook_NoBonusShowsNone", () => {
  renderBook("job-6", 1)

  expect(screen.getByRole("list", { name: "補正" })).toHaveTextContent(/^無$/)
})
