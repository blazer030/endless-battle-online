import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import type { InfoJobVo } from "../../game/infoJobs"
import {
  makeInfoGuide,
  makeInfoItems,
  makeInfoJob,
  makeInfoJobs,
  makeInfoMonsters,
  makeInfoSkill,
} from "../../test/fixtures"
import { InfoPage } from "./InfoPage"

const address = () => window.location.pathname + window.location.search

const openPage = async (path: string, jobs: InfoJobVo[] = makeInfoJobs()) => {
  window.history.replaceState(null, "", path)
  const page = render(
    <InfoPage
      api={{
        getInfoJobs: async () => jobs,
        getInfoMonsters: async () => makeInfoMonsters(),
        getInfoItems: async () => makeInfoItems(),
        getInfoGuide: async () => makeInfoGuide(),
      }}
    />,
  )
  await waitFor(() => expect(screen.queryByText("讀取中")).toBeNull())
  return page
}

const detail = () => screen.getByRole("dialog")
const detailName = () => within(detail()).getByRole("heading", { level: 2 }).textContent
const press = (name: string, area: HTMLElement = document.body) =>
  userEvent.click(within(area).getByRole("button", { name }))
const portraits = (area: ParentNode = document) =>
  [...area.querySelectorAll('[data-asset^="portraits/"]')].map((image) =>
    image.getAttribute("data-asset"),
  )

beforeEach(() => window.history.replaceState(null, "", "/info/jobs"))
afterEach(() => window.history.replaceState(null, "", "/"))

describe("the address", () => {
  // 規格「Paths that name nothing」的例子表
  it.each([
    ["/info", "/info/jobs"],
    ["/info/nothing", "/info/jobs"],
    ["/info/jobs/job-999", "/info/jobs"],
    ["/info/jobs?view=growth", "/info/jobs?view=growth"],
    ["/info/jobs/job-10?view=growth", "/info/jobs/job-10?view=growth"],
  ])("%s shows %s without a new history entry", async (opened, shown) => {
    window.history.replaceState(null, "", opened)
    const entries = window.history.length

    await openPage(opened)

    await waitFor(() => expect(address()).toBe(shown))
    expect(window.history.length).toBe(entries)
    expect(screen.queryAllByRole("table", { hidden: true })).toHaveLength(
      shown.includes("growth") ? 2 : 0,
    )
    expect(screen.queryAllByRole("dialog")).toHaveLength(shown.includes("job-10") ? 1 : 0)
  })

  // 規格「A deep link survives a reload」：重新整理就是用同一個網址重新打開
  it("a job's address opens its detail over the list", async () => {
    await openPage("/info/jobs/job-10")

    expect(detailName()).toBe("劍士")
    expect(screen.getByText("一階", { selector: "h2" })).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "返回" })).toBeNull()
  })

  // 規格「Back closes the detail」
  it("the browser's back button closes the detail", async () => {
    await openPage("/info/jobs")
    await userEvent.click(screen.getByRole("button", { name: /^劍士/ }))
    expect(address()).toBe("/info/jobs/job-10")

    window.history.back()

    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull())
    expect(address()).toBe("/info/jobs")
  })
})

describe("the job list", () => {
  // 規格「Cards by tier」
  it("lists the jobs under their tier", async () => {
    await openPage("/info/jobs")

    const names = (tier: string) =>
      within(screen.getByRole("region", { name: tier }))
        .getAllByRole("button")
        .map((card) => card.querySelector("b")?.textContent)
    expect(names("一階")).toEqual(["戰士", "樂手"])
    expect(names("二階")).toEqual(["騎士", "劍士", "吟遊詩人"])
    expect(screen.getByRole("button", { name: /^騎士/ })).toHaveTextContent(
      "戰士熟練度 Lv 3、樂手熟練度 Lv 3",
    )
  })

  // 規格「Switching the portraits」
  it("the chosen sex changes every card and carries into the detail", async () => {
    await openPage("/info/jobs")
    expect(portraits()).toContain("portraits/job-6-male")

    await press("女")

    expect(portraits().every((key) => key?.endsWith("-female"))).toBe(true)
    await userEvent.click(screen.getByRole("button", { name: /^戰士/ }))
    expect(portraits(detail())).toEqual(["portraits/job-6-female"])
    expect(within(detail()).getByRole("button", { name: "女" })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
  })

  // 規格「Growth view」
  it("每級成長 replaces the cards with a table per tier", async () => {
    await openPage("/info/jobs")

    await press("每級成長")

    expect(address()).toBe("/info/jobs?view=growth")
    expect(screen.queryByRole("button", { name: "女" })).toBeNull()
    const row = screen.getByRole("row", { name: /^戰士/ })
    const cells = within(row).getAllByRole("cell")
    expect(cells.map((cell) => cell.textContent)).toEqual([
      "3～5",
      "0～1",
      "1",
      "1～2",
      "40～60",
      "2～4",
    ])
    expect(cells.map((cell) => cell.hasAttribute("data-main"))).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ])
    await press("戰士")
    expect(address()).toBe("/info/jobs/job-6?view=growth")
    expect(detailName()).toBe("戰士")
  })

  // 規格「The request fails」
  it("offers to request again when the list cannot be read", async () => {
    let requests = 0
    const getInfoJobs = async () => {
      requests += 1
      if (requests === 1) throw new TypeError("Failed to fetch")
      return makeInfoJobs()
    }
    render(
      <InfoPage
        api={{
          getInfoJobs,
          getInfoMonsters: async () => makeInfoMonsters(),
          getInfoItems: async () => makeInfoItems(),
          getInfoGuide: async () => makeInfoGuide(),
        }}
      />,
    )
    expect(screen.getByText("讀取中")).toBeInTheDocument()
    expect(await screen.findByText("讀取失敗")).toBeInTheDocument()

    await press("重試")

    expect(await screen.findByRole("region", { name: "一階" })).toBeInTheDocument()
    expect(requests).toBe(2)
  })
})

describe("the job detail window", () => {
  // 規格「Opening and closing keeps the list in place」：清單不卸載，只是不能操作、不能捲
  it("closes back to the same list by the close control and by the area outside", async () => {
    await openPage("/info/jobs?view=growth")
    const list = screen.getByRole("main")
    const isLocked = () => document.documentElement.style.overflow === "hidden"

    for (const close of [
      () => press("關閉"),
      () => userEvent.click(detail().parentElement as HTMLElement),
    ]) {
      await press("劍士")
      expect(list).toHaveAttribute("inert")
      expect(isLocked()).toBe(true)

      await close()

      expect(screen.queryByRole("dialog")).toBeNull()
      expect(address()).toBe("/info/jobs?view=growth")
      expect(screen.getByRole("main")).toBe(list)
      expect(list).not.toHaveAttribute("inert")
      expect(isLocked()).toBe(false)
    }
  })

  // 鍵盤：開著時跑不到後面的上方列；怎麼關都回到打開它的地方，看過別的職業也一樣
  it.each([
    { path: "/info/jobs", opener: /^戰士/ },
    { path: "/info/jobs?view=growth", opener: "戰士" },
  ])("keeps the focus inside and gives it back to the opener ($path)", async ({ path, opener }) => {
    await openPage(path)
    const header = () => [
      screen.getByRole("link", { name: "進入遊戲" }),
      screen.getByRole("button", { name: "職業" }),
    ]
    const closings = [
      () => press("關閉"),
      async () => {
        await press("騎士", detail())
        await press("關閉")
      },
      async () => window.history.back(),
    ]

    for (const close of closings) {
      await userEvent.click(screen.getByRole("button", { name: opener }))
      expect(detail()).toHaveFocus()
      for (const control of header()) expect(control).toHaveAttribute("tabindex", "-1")

      await close()

      await waitFor(() => expect(screen.getByRole("button", { name: opener })).toHaveFocus())
      for (const control of header()) expect(control).not.toHaveAttribute("tabindex")
    }
  })

  it("leaves the focus alone when the detail was opened from its address", async () => {
    await openPage("/info/jobs/job-6")

    await press("關閉")

    expect(screen.getByRole("button", { name: /^戰士/ })).not.toHaveFocus()
  })

  // 規格「Back through the jobs visited」「Links between jobs」
  it("the back control returns through the jobs visited", async () => {
    await openPage("/info/jobs")
    await userEvent.click(screen.getByRole("button", { name: /^戰士/ }))
    const scrolled = () => within(detail()).getByTestId("window-scroll")
    const backControl = () => screen.queryByRole("button", { name: "返回" })
    expect(within(detail()).queryByRole("heading", { name: "轉職自" })).toBeNull()
    expect(backControl()).toBeNull()

    scrolled().scrollTop = 200
    await press("騎士", detail())
    expect(detailName()).toBe("騎士")
    expect(scrolled().scrollTop).toBe(0)
    await press("樂手", detail())
    expect(detailName()).toBe("樂手")

    scrolled().scrollTop = 200
    await press("返回")
    await waitFor(() => expect(detailName()).toBe("騎士"))
    expect(scrolled().scrollTop).toBe(0)
    await press("返回")
    await waitFor(() => expect(detailName()).toBe("戰士"))
    expect(backControl()).toBeNull()
  })

  it("shows the sections in the specification's order", async () => {
    await openPage("/info/jobs/job-11")

    expect(
      within(detail())
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(["基本", "轉職自", "每級成長", "能力計算", "熟練度獎勵", "技能"])
    expect(detail()).toHaveTextContent("普通攻擊物理")
    expect(detail()).toHaveTextContent("力量 × 1.5＋敏捷 × 0.3")
    expect(detail()).toHaveTextContent("力量 +3%累計 50,000")
  })

  const withSkills = (...skills: ReturnType<typeof makeInfoSkill>[]) => [makeInfoJob({ skills })]
  const skillRow = (name: string) => screen.getByRole("article", { name })

  // 規格「Reading a skill at another level」
  it("moving one skill's level leaves the others alone", async () => {
    const levels = makeInfoSkill().levels.map((level) =>
      level.level === 6 ? { ...level, money: 320000 } : level,
    )
    await openPage(
      "/info/jobs/job-6",
      withSkills(makeInfoSkill({ levels }), makeInfoSkill({ id: "skill-2", name: "鐵壁" })),
    )
    expect(skillRow("爆氣")).toHaveTextContent("習得費用1,000")

    fireEvent.change(within(skillRow("爆氣")).getByRole("slider"), { target: { value: "6" } })

    expect(skillRow("爆氣")).toHaveTextContent("Lv 6 / 10")
    expect(skillRow("爆氣")).toHaveTextContent("消耗SP 15")
    expect(skillRow("爆氣")).toHaveTextContent("造成 125% 物理傷害")
    expect(skillRow("爆氣")).toHaveTextContent("升級費用320,000")
    expect(skillRow("爆氣")).not.toHaveTextContent("習得費用")
    expect(skillRow("鐵壁")).toHaveTextContent("Lv 1 / 10")
  })

  // 規格「The mastery skill」
  it("the mastery skill has no level control", async () => {
    const { levels } = makeInfoSkill()
    await openPage(
      "/info/jobs/job-6",
      withSkills(
        makeInfoSkill({ name: "戰神降臨", mastery: true, maxLevel: 1, levels: levels.slice(0, 1) }),
      ),
    )

    expect(within(skillRow("戰神降臨")).queryByRole("slider")).toBeNull()
    expect(skillRow("戰神降臨")).toHaveTextContent("奧義")
    expect(skillRow("戰神降臨")).toHaveTextContent("習得熟練度 Lv 5")
    expect(skillRow("戰神降臨")).not.toHaveTextContent("Lv 1 / 1")
  })
})
