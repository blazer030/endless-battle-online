import { render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../../App"
import { mockFetch } from "../../test/fetchMock"
import type { MonsterDto } from "./MonsterConverter"
import { monsterDto, placeRecords } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const renderMonsters = (monsters: unknown[]) => {
  mockFetch({
    "GET /admin/content/monsters": monsters,
    "GET /admin/content/places": placeRecords,
    "GET /admin/draft": { exists: false, valid: true, error: null },
  })
  render(
    <MemoryRouter initialEntries={["/monsters"]}>
      <App />
    </MemoryRouter>,
  )
}

const monsters = [
  monsterDto({ id: "monster-1", name: "史萊姆" }),
  monsterDto({ id: "monster-2", name: "水母" }),
  monsterDto({ id: "monster-3", name: "沙漠史萊姆", money: 27 }),
  monsterDto({ id: "monster-4", name: "全域怪" }),
]

describe("MonsterListPage", () => {
  // 等級與地點改由遭遇清單決定：清單顯示金錢，沒有地區欄與地區篩選
  it("shows the money and no place column or filter", async () => {
    renderMonsters(monsters)

    const row = await screen.findByRole("row", { name: /monster-3/ })

    expect(within(row).getByText("27")).toBeInTheDocument()
    expect(screen.queryByRole("columnheader", { name: "地區" })).not.toBeInTheDocument()
    expect(screen.queryByRole("combobox", { name: "地區" })).not.toBeInTheDocument()
  })

  it("filters by the search box", async () => {
    renderMonsters(monsters)
    await screen.findByRole("row", { name: /monster-3/ })

    await userEvent.type(screen.getByPlaceholderText("搜尋 id 或名稱"), "史萊姆")

    expect(screen.getByRole("row", { name: /monster-1/ })).toBeInTheDocument()
    expect(screen.getByRole("row", { name: /monster-3/ })).toBeInTheDocument()
    expect(screen.queryByRole("row", { name: /monster-2/ })).not.toBeInTheDocument()
    expect(screen.queryByRole("row", { name: /monster-4/ })).not.toBeInTheDocument()
  })

  it("matches the id without caring about case", async () => {
    renderMonsters(monsters)
    await screen.findByRole("row", { name: /monster-3/ })

    await userEvent.type(screen.getByPlaceholderText("搜尋 id 或名稱"), "MONSTER-2")

    expect(screen.getByRole("row", { name: /monster-2/ })).toBeInTheDocument()
    expect(screen.queryByRole("row", { name: /monster-1/ })).not.toBeInTheDocument()
  })

  it("shows the path of a missing field and no rows", async () => {
    const withoutMoney: Partial<MonsterDto> = monsterDto({ id: "monster-2" })
    delete withoutMoney.money
    renderMonsters([monsterDto(), withoutMoney])

    expect(await screen.findByText(/monsters\[1\]\.money/)).toBeInTheDocument()
    expect(screen.queryByRole("row", { name: /monster-1/ })).not.toBeInTheDocument()
  })

  // 規格 admin-console「The monster form edits rarity and whether it can hatch」：清單顯示有效值
  it("shows the effective rarity and whether the monster can hatch", async () => {
    renderMonsters([
      monsterDto(),
      monsterDto({ id: "monster-2", effectiveRarity: "Rare", effectiveHatchable: false }),
    ])

    const common = await screen.findByRole("row", { name: /monster-1/ })
    const rare = screen.getByRole("row", { name: /monster-2/ })
    expect(screen.getByRole("columnheader", { name: "稀有度" })).toBeInTheDocument()
    expect(screen.getByRole("columnheader", { name: "可孵化" })).toBeInTheDocument()
    expect([within(common).getByText("普通"), within(common).getByText("可以")]).toHaveLength(2)
    expect([within(rare).getByText("稀有"), within(rare).getByText("不可以")]).toHaveLength(2)
  })

  it("shows a monster normally when the response has an extra field", async () => {
    renderMonsters([{ ...monsterDto(), legacyField: 3 }])

    expect(await screen.findByRole("row", { name: /monster-1/ })).toBeInTheDocument()
  })

  it("pages the list at 50 rows", async () => {
    renderMonsters(
      Array.from({ length: 51 }, (_, index) =>
        monsterDto({ id: `page-${index + 1}`, name: `怪${index + 1}` }),
      ),
    )

    // 查 50 列的 role 很慢，全部測試一起跑時會逾時；這裡只需要文字
    expect(await screen.findByText("page-50")).toBeInTheDocument()
    expect(screen.queryByText("page-51")).not.toBeInTheDocument()
  })
})
