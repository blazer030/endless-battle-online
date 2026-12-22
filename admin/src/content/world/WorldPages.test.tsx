import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../../App"
import { chooseOption } from "../../test/antd"
import { mockFetch, respond, type FetchCall } from "../../test/fetchMock"
import { ContentParseError } from "../shared/parse"
import { AreaConverter, PlaceConverter, type AreaDto, type PlaceDto } from "./WorldConverter"
import { itemRecords } from "../monsters/testData"
import { areas, firstStar, placeDto, places } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const savedStatus = { exists: true, valid: true, error: null }

function renderPage(path: string): FetchCall[] {
  const calls = mockFetch({
    "GET /admin/content/areas": areas,
    "GET /admin/content/places": places,
    "GET /admin/draft": { exists: false, valid: true, error: null },
    "GET /admin/content/items": itemRecords,
    "PUT /admin/content/areas/central": savedStatus,
    "PUT /admin/content/places/1": savedStatus,
    "POST /admin/content/places": respond(201, savedStatus),
  })
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
  return calls
}

async function openEdit(id: string) {
  const row = await screen.findByRole("row", { name: new RegExp(`^${id} `) })
  await userEvent.click(within(row).getByRole("button", { name: "編輯" }))
  return screen.findByRole("dialog")
}

const lastBody = <T,>(calls: FetchCall[], method: string) =>
  calls.filter((call) => call.method === method).at(-1)?.body as T

describe("AreaConverter", () => {
  it("keeps every field through toVo and toDto", () => {
    const dto: AreaDto = {
      id: "south",
      name: "南方大陸",
      placeIds: [2, 3],
      experienceMultiplier: 1.5,
      stars: [
        firstStar,
        {
          levelBonus: 12,
          experienceMultiplier: 1.2,
          liberation: {
            title: "解放南方大陸・2 星",
            kills: [{ monsterId: "monster-1", count: 30, minimumMonsterLevel: 13 }],
            deliver: [{ itemId: "item-7", quantity: 5 }],
          },
        },
      ],
    }

    expect(AreaConverter.toDto(AreaConverter.toVo(dto))).toEqual(dto)
  })
})

describe("PlaceConverter", () => {
  it("keeps every field through toVo and toDto", () => {
    const dto = placeDto({
      drops: [
        { itemId: "item-7", dropRarity: 40, minimumMonsterLevel: null, maximumMonsterLevel: 12 },
      ],
    })

    expect(PlaceConverter.toDto(PlaceConverter.toVo(dto))).toEqual(dto)
  })

  it("reports the path of a missing recommended level", () => {
    const dto = placeDto({ recommendedLevel: { minimum: 1 } as never })

    expect(() => PlaceConverter.toVo(dto, "places[0]")).toThrow(ContentParseError)
    expect(() => PlaceConverter.toVo(dto, "places[0]")).toThrow(
      "places[0].recommendedLevel.maximum",
    )
  })
})

describe("AreaListPage", () => {
  it("shows place names and sends the two chosen places", async () => {
    const calls = renderPage("/areas")
    const row = await screen.findByRole("row", { name: /^south / })
    expect(within(row).getByText("灼熱荒漠、古代禁區")).toBeInTheDocument()

    const dialog = await openEdit("central")
    await chooseOption(within(dialog).getByRole("combobox", { name: "地區" }), "灼熱荒漠")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT")).toEqual({ ...areas[0], placeIds: [1, 2] })
  })

  // 規格 admin-console「New fields on the monster, place and area forms」的大區部分
  it("saves the experience multiplier", async () => {
    const calls = renderPage("/areas")
    const dialog = await openEdit("central")

    const multiplier = within(dialog).getByLabelText("經驗倍率")
    await userEvent.clear(multiplier)
    await userEvent.type(multiplier, "2.25")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT")).toEqual({ ...areas[0], experienceMultiplier: 2.25 })
  })
})

describe("PlaceListPage", () => {
  // 規格 admin-console「The places page has no restricted setting」
  it("has no restricted setting in the list or the form", async () => {
    renderPage("/places")
    await screen.findByRole("row", { name: /^1 / })

    expect(screen.queryByRole("combobox", { name: "是否禁區" })).not.toBeInTheDocument()
    expect(screen.queryByText("禁區")).not.toBeInTheDocument()

    const dialog = await openEdit("3")
    expect(within(dialog).queryByRole("checkbox", { name: "禁區" })).not.toBeInTheDocument()
  })

  it("filters by area and shows the area name", async () => {
    renderPage("/places")
    const row = await screen.findByRole("row", { name: /^2 / })
    expect(within(row).getByText("南方大陸")).toBeInTheDocument()

    await chooseOption(screen.getByRole("combobox", { name: "大陸" }), "中央大陸")

    expect(screen.getByRole("row", { name: /^1 / })).toBeInTheDocument()
    expect(screen.queryByRole("row", { name: /^2 / })).not.toBeInTheDocument()
  })

  it("edits sub-place names and the recommended level", async () => {
    const calls = renderPage("/places")
    const dialog = await openEdit("1")

    await userEvent.click(within(dialog).getByRole("button", { name: "新增子地區" }))
    await userEvent.type(within(dialog).getByLabelText("子地區 3"), "白沙海灣")
    const maximum = within(dialog).getByLabelText("推薦等級最大")
    await userEvent.clear(maximum)
    await userEvent.type(maximum, "12")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<PlaceDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<PlaceDto>(calls, "PUT")).toEqual({
      ...places[0],
      subPlaceNames: ["香茅綠地", "綠風草地", "白沙海灣"],
      recommendedLevel: { minimum: 1, maximum: 12 },
    })
  })

  // 規格 admin-console「New fields on the monster, place and area forms」的地點部分
  it("adds a drop to the place", async () => {
    const calls = renderPage("/places")
    const dialog = await openEdit("1")

    await userEvent.click(within(dialog).getByRole("button", { name: "新增掉落" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "掉落道具 2" }), "錢包")
    const rarity = within(dialog).getByLabelText("掉落難度 2")
    await userEvent.clear(rarity)
    await userEvent.type(rarity, "90")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<PlaceDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<PlaceDto>(calls, "PUT").drops).toEqual([
      { itemId: "item-7", dropRarity: 40, minimumMonsterLevel: null, maximumMonsterLevel: null },
      { itemId: "item-204", dropRarity: 90, minimumMonsterLevel: null, maximumMonsterLevel: null },
    ])
  })

  it("creates a place with a numeric id from a copy", async () => {
    const calls = renderPage("/places")
    await screen.findByRole("row", { name: /^1 / })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    await chooseOption(within(dialog).getByRole("combobox", { name: "複製自" }), "2 灼熱荒漠")
    expect(within(dialog).getByLabelText("id")).toHaveValue("")
    await userEvent.type(within(dialog).getByLabelText("id"), "30")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<PlaceDto>(calls, "POST")).toBeDefined())
    expect(lastBody<PlaceDto>(calls, "POST")).toEqual({ ...places[1], id: 30 })
  })
})
