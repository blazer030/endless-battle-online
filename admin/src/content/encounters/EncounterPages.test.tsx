import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../../App"
import { chooseOption, visibleOptions } from "../../test/antd"
import { mockFetch, respond, type FetchCall } from "../../test/fetchMock"
import { EncounterConverter, type EncounterDto } from "./EncounterConverter"
import { encounterDto, encounterMonsters, encounterPlaces, encounters } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const savedStatus = { exists: true, valid: true, error: null }

const firstRow = "/admin/content/encounters/1%3A1%3Amonster-1"

function renderPage(routes: Record<string, unknown> = {}): FetchCall[] {
  const calls = mockFetch({
    "GET /admin/content/encounters": encounters,
    "GET /admin/content/places": encounterPlaces,
    "GET /admin/content/monsters": encounterMonsters,
    "GET /admin/draft": { exists: false, valid: true, error: null },
    [`PUT ${firstRow}`]: savedStatus,
    "POST /admin/content/encounters": respond(201, savedStatus),
    ...routes,
  })
  render(
    <MemoryRouter initialEntries={["/encounters"]}>
      <App />
    </MemoryRouter>,
  )
  return calls
}

const rowsShown = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.textContent)

const lastBody = (calls: FetchCall[], method: string) =>
  calls.filter((call) => call.method === method).at(-1)?.body as EncounterDto

const setNumber = async (dialog: HTMLElement, label: string, value: string) => {
  const input = within(dialog).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
}

async function openEdit(text: string) {
  const row = await screen.findByRole("row", { name: new RegExp(text) })
  await userEvent.click(within(row).getByRole("button", { name: "編輯" }))
  return screen.findByRole("dialog")
}

describe("EncounterConverter", () => {
  it("keeps every field through toVo and toDto", () => {
    for (const dto of encounters) {
      expect(EncounterConverter.toDto(EncounterConverter.toVo(dto))).toEqual(dto)
    }
  })
})

describe("EncounterListPage", () => {
  it("shows the place, sub-place and monster names with the levels", async () => {
    renderPage()

    await screen.findByRole("row", { name: /黑暗沼澤/ })

    expect(rowsShown()).toContain("中央平原綠風草地史萊姆2～31")
    expect(rowsShown()).toContain("全域流浪商人1～11")
    expect(rowsShown()).toContain("黑暗沼澤泥沼沼澤蛙8～102")
  })

  // 規格 admin-console「Filter and edit rows」
  it("filters by place and saves the new levels", async () => {
    const calls = renderPage()
    await screen.findByRole("row", { name: /黑暗沼澤/ })

    await chooseOption(screen.getByRole("combobox", { name: "地點" }), "中央平原")

    expect(rowsShown()).toHaveLength(2)
    expect(rowsShown().every((text) => text?.startsWith("中央平原"))).toBe(true)

    const dialog = await openEdit("香茅綠地")
    await setNumber(dialog, "最低等級", "2")
    await setNumber(dialog, "最高等級", "4")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody(calls, "PUT")).toBeDefined())
    expect(calls.filter((call) => call.method === "PUT").at(-1)?.url).toBe(firstRow)
    expect(lastBody(calls, "PUT")).toEqual({ ...encounters[0], minimumLevel: 2, maximumLevel: 4 })
  })

  // 規格 admin-console「Minimum stars of an encounter row」
  it("saves the minimum stars and shows them in the list", async () => {
    let row = encounters[0]!
    const calls = renderPage({
      "GET /admin/content/encounters": () => [row, ...encounters.slice(1)],
      [`PUT ${firstRow}`]: () => {
        row = { ...row, minimumStars: 3 }
        return savedStatus
      },
    })
    const dialog = await openEdit("香茅綠地")

    await setNumber(dialog, "幾星以上", "3")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(rowsShown()).toContain("中央平原香茅綠地史萊姆1～13"))
    expect(screen.getByRole("columnheader", { name: "幾星以上" })).toBeInTheDocument()
    expect(lastBody(calls, "PUT")).toEqual({ ...encounters[0], minimumStars: 3 })
  })

  // 列的 id 由地點、分區、怪物組成，編輯時不能改
  it("does not change the place, sub-place or monster of an existing row", async () => {
    renderPage()
    const dialog = await openEdit("香茅綠地")

    for (const name of ["地點", "分區", "怪物"]) {
      expect(within(dialog).getByRole("combobox", { name })).toBeDisabled()
    }
  })

  // 規格 admin-console「Delete a row」
  it("deletes a row after confirming", async () => {
    let deleted = false
    const calls = renderPage({
      "GET /admin/content/encounters": () => (deleted ? encounters.slice(1) : encounters),
      [`DELETE ${firstRow}`]: () => {
        deleted = true
        return savedStatus
      },
    })
    const row = await screen.findByRole("row", { name: /香茅綠地/ })

    await userEvent.click(within(row).getByRole("button", { name: "刪除" }))
    await userEvent.click(await screen.findByRole("button", { name: "確定刪除" }))

    await waitFor(() =>
      expect(screen.queryByRole("row", { name: /香茅綠地/ })).not.toBeInTheDocument(),
    )
    expect(calls.filter((call) => call.method === "DELETE").map((call) => call.url)).toEqual([
      firstRow,
    ])
  })

  // 規格 admin-console「The server rejects a broken row」
  it("shows the draft error the server reports after saving", async () => {
    const error =
      "encounters.json 的第 1 列（地區 1 分區 1 怪物 monster-1）：minimumLevel 不能大於 maximumLevel"
    let saved = false
    const invalid = { exists: true, valid: false, error }
    renderPage({
      "GET /admin/draft": () => (saved ? invalid : { exists: false, valid: true, error: null }),
      [`PUT ${firstRow}`]: () => {
        saved = true
        return invalid
      },
    })
    const dialog = await openEdit("香茅綠地")

    await setNumber(dialog, "最低等級", "9")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    expect(await screen.findByText(error)).toBeInTheDocument()
  })

  // 規格 admin-console「Choose an encounter row's place, sub-place and monster」
  it("creates a row from the chosen place, sub-place and monster", async () => {
    const calls = renderPage()
    await screen.findByRole("row", { name: /黑暗沼澤/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    await chooseOption(within(dialog).getByRole("combobox", { name: "地點" }), "中央平原")
    await chooseOption(within(dialog).getByRole("combobox", { name: "分區" }), "綠風草地")
    await chooseOption(within(dialog).getByRole("combobox", { name: "怪物" }), "史萊姆")
    await setNumber(dialog, "最低等級", "3")
    await setNumber(dialog, "最高等級", "5")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody(calls, "POST")).toBeDefined())
    expect(lastBody(calls, "POST")).toEqual(
      encounterDto({
        placeId: 1,
        subPlace: 2,
        monsterId: "monster-1",
        minimumLevel: 3,
        maximumLevel: 5,
      }),
    )
  })

  // 規格 admin-console Example「sub-places follow the place」
  it("offers the sub-places of the chosen place and clears the old choice", async () => {
    renderPage()
    await screen.findByRole("row", { name: /黑暗沼澤/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")
    await chooseOption(within(dialog).getByRole("combobox", { name: "地點" }), "中央平原")
    await chooseOption(within(dialog).getByRole("combobox", { name: "分區" }), "綠風草地")

    await chooseOption(within(dialog).getByRole("combobox", { name: "地點" }), "黑暗沼澤")

    const subPlace = within(dialog).getByRole("combobox", { name: "分區" })
    expect(within(dialog).queryByTitle("綠風草地")).not.toBeInTheDocument()
    await userEvent.click(subPlace)
    // 剛關閉的地點選單可能還在收合，只看分區的名稱
    await waitFor(() =>
      expect(visibleOptions()).toEqual(expect.arrayContaining(["泥沼", "枯木林"])),
    )
    expect(visibleOptions()).not.toContain("綠風草地")
  })

  // 全域與沒有分區的地點不填分區
  it("saves no sub-place for the global place", async () => {
    const calls = renderPage()
    await screen.findByRole("row", { name: /黑暗沼澤/ })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    await chooseOption(within(dialog).getByRole("combobox", { name: "地點" }), "全域")
    expect(within(dialog).getByRole("combobox", { name: "分區" })).toBeDisabled()
    await chooseOption(within(dialog).getByRole("combobox", { name: "怪物" }), "沼澤蛙")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody(calls, "POST")).toBeDefined())
    expect(lastBody(calls, "POST")).toEqual(
      encounterDto({ placeId: 0, subPlace: null, monsterId: "monster-2" }),
    )
  })
})
