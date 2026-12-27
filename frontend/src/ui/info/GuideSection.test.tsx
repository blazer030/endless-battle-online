import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import type { InfoGuideVo } from "../../game/infoGuide"
import { makeInfoGuide, makeInfoItems, makeInfoJobs, makeInfoMonsters } from "../../test/fixtures"
import { InfoPage } from "./InfoPage"

const address = () => window.location.pathname + window.location.search

const openPage = (
  path: string,
  getInfoGuide = async (): Promise<InfoGuideVo> => makeInfoGuide(),
) => {
  window.history.replaceState(null, "", path)
  const load = vi.fn(getInfoGuide)
  render(
    <InfoPage
      api={{
        getInfoJobs: async () => makeInfoJobs(),
        getInfoMonsters: async () => makeInfoMonsters(),
        getInfoItems: async () => makeInfoItems(),
        getInfoGuide: load,
      }}
    />,
  )
  return load
}

const loaded = () => waitFor(() => expect(screen.queryByText("讀取中")).toBeNull())
const press = (name: string) => userEvent.click(screen.getByRole("button", { name }))
const topic = () =>
  within(screen.getByRole("group", { name: "類別" }))
    .getAllByRole("button")
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.textContent)
const card = (name: string) => screen.getByRole("region", { name })
const rows = (name: string) =>
  within(card(name))
    .getAllByRole("row")
    .slice(1)
    .map((row) => [...row.children].map((value) => value.textContent))

beforeEach(() => window.history.replaceState(null, "", "/info/jobs"))
afterEach(() => window.history.replaceState(null, "", "/"))

describe("the guide section", () => {
  it("the header opens it after the other sections", async () => {
    openPage("/info/jobs")
    const tabs = within(screen.getByRole("navigation", { name: "資訊分類" }))
    expect(tabs.getAllByRole("button").map((tab) => tab.textContent)).toEqual([
      "職業",
      "怪物",
      "道具",
      "機制",
    ])

    await press("機制")

    expect(address()).toBe("/info/guide/battle")
    expect(screen.getByRole("heading", { level: 1, name: "機制" })).toBeInTheDocument()
    expect(tabs.getByRole("button", { name: "機制" })).toHaveAttribute("aria-current", "page")
  })

  // 規格「Guide addresses」的例子表
  it.each([
    ["/info/guide", "/info/guide/battle", "戰鬥"],
    ["/info/guide/pets", "/info/guide/pets", "寵物"],
    ["/info/guide/cooking", "/info/guide/battle", "戰鬥"],
  ])("%s shows %s without a new history entry", async (opened, shown, name) => {
    window.history.replaceState(null, "", opened)
    const entries = window.history.length

    openPage(opened)
    await loaded()

    expect(address()).toBe(shown)
    expect(topic()).toEqual([name])
    expect(window.history.length).toBe(entries)
  })

  // 規格「Changing topic」
  it("selecting a topic starts from the top and back returns", async () => {
    openPage("/info/guide/battle")
    document.documentElement.scrollTop = 500

    await press("鍛造")
    expect(address()).toBe("/info/guide/forge")
    expect(document.documentElement.scrollTop).toBe(0)
    expect(card("精鍊")).toBeInTheDocument()
    expect(screen.queryByRole("region", { name: "命中" })).toBeNull()

    window.history.back()
    await waitFor(() => expect(address()).toBe("/info/guide/battle"))
    expect(await screen.findByRole("region", { name: "命中" })).toBeInTheDocument()
  })

  // 規格「The star level table」「The room table」「The mercenary table」
  it("the tables show the rule data", async () => {
    openPage("/info/guide/adventure")
    await loaded()

    expect(rows("星數與解放")).toEqual([
      ["1 星", "—", "× 1"],
      ["2 星", "+12", "× 1.2"],
    ])
    expect(card("星數與解放")).toHaveTextContent("30 隻")
    expect(rows("旅館房間")).toEqual([["學徒閣樓", "經驗 × 1.1", "100"]])
    expect(rows("傭兵")).toEqual([["F級傭兵", "850", "65%", "30%", "30%", "5 場"]])
  })

  it("the text does not wait for the rule data", async () => {
    openPage("/info/guide/adventure", () => new Promise(() => {}))

    expect(card("自動住宿")).toHaveTextContent("打完就住宿")
    expect(screen.getAllByText("讀取中")).toHaveLength(3)
    expect(card("旅館房間")).toHaveTextContent("一次只能住一間")

    await press("成長")
    expect(within(card("熟練度")).getByText("讀取中")).toBeInTheDocument()
  })

  // 規格「The rule data fails」
  it("failed rule data replaces only its parts and can be retried", async () => {
    let isFailing = true
    const load = openPage("/info/guide/adventure", async () => {
      if (isFailing) throw new Error("offline")
      return makeInfoGuide()
    })
    await loaded()

    for (const name of ["星數與解放", "旅館房間", "傭兵"]) {
      expect(card(name)).toHaveTextContent("讀取失敗")
      expect(within(card(name)).getByRole("button", { name: "重試" })).toBeInTheDocument()
      expect(within(card(name)).queryByRole("table")).toBeNull()
    }
    for (const name of ["一場接一場", "自動住宿", "怪物等級", "報酬"]) {
      expect(card(name)).not.toHaveTextContent("讀取失敗")
      expect(within(card(name)).getAllByRole("listitem").length).toBeGreaterThan(0)
    }

    isFailing = false
    await userEvent.click(within(card("傭兵")).getByRole("button", { name: "重試" }))
    expect(await within(card("傭兵")).findByText("F級傭兵")).toBeInTheDocument()
    expect(rows("旅館房間")).toHaveLength(1)
    expect(load).toHaveBeenCalledTimes(2)
  })
})
