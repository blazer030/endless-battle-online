import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router"
import { afterEach, describe, expect, it, vi } from "vitest"
import { App } from "../../App"
import { chooseOption, findOption, visibleOptions } from "../../test/antd"
import { mockFetch, respond, type FetchCall } from "../../test/fetchMock"
import { ContentParseError } from "../shared/parse"
import { AreaConverter, PlaceConverter, type AreaDto, type PlaceDto } from "./WorldConverter"
import { itemRecords, monsterDto } from "../monsters/testData"
import { areas, firstStar, placeDto, places } from "./testData"

afterEach(() => {
  vi.unstubAllGlobals()
})

const savedStatus = { exists: true, valid: true, error: null }

function renderPage(path: string, routes: Record<string, unknown> = {}): FetchCall[] {
  const calls = mockFetch({
    "GET /admin/content/areas": areas,
    "GET /admin/content/places": places,
    "GET /admin/draft": { exists: false, valid: true, error: null },
    "GET /admin/content/items": itemRecords,
    "GET /admin/content/monsters": [
      monsterDto(),
      monsterDto({ id: "monster-2", name: "沼澤蛙" }),
      monsterDto({ id: "monster-3", name: "米列", exclusiveMissionId: "mission-2" }),
    ],
    "PUT /admin/content/areas/central": savedStatus,
    "PUT /admin/content/places/1": savedStatus,
    "POST /admin/content/places": respond(201, savedStatus),
    ...routes,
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

const setNumber = async (dialog: HTMLElement, label: string, value: string) => {
  const input = within(dialog).getByLabelText(label)
  await userEvent.clear(input)
  await userEvent.type(input, value)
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
      published: false,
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

// 規格 admin-console「The console edits an area's published flag」
describe("the published flag of an area", () => {
  it("hides an area from the information page and tags it in the list", async () => {
    let saved: unknown = areas[0]
    const calls = renderPage("/areas", {
      "GET /admin/content/areas": () => [saved, areas[1]],
      "PUT /admin/content/areas/central": () => {
        saved = { ...areas[0], published: false }
        return savedStatus
      },
    })
    const dialog = await openEdit("central")
    const published = within(dialog).getByRole("switch", { name: "公開在資訊頁" })
    expect(published).toBeChecked()

    await userEvent.click(published)
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() =>
      expect(lastBody<AreaDto>(calls, "PUT")).toEqual({ ...areas[0], published: false }),
    )
    const row = screen.getByRole("row", { name: /^central / })
    expect(await within(row).findByText("未公開")).toBeInTheDocument()
  })

  it("shows no tag when every area is published", async () => {
    renderPage("/areas")
    await screen.findByRole("row", { name: /^central / })

    expect(screen.queryByText("未公開")).not.toBeInTheDocument()
  })

  it("publishes a new area by default", async () => {
    const calls = renderPage("/areas", { "POST /admin/content/areas": respond(201, savedStatus) })
    await screen.findByRole("row", { name: /^central / })
    await userEvent.click(screen.getByRole("button", { name: "新增" }))
    const dialog = await screen.findByRole("dialog")

    await userEvent.type(within(dialog).getByLabelText("id"), "north")
    await userEvent.type(within(dialog).getByLabelText("名稱"), "北方大陸")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "POST")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "POST").published).toBe(true)
  })
})

// 規格 admin-console「The console edits the liberation fields」的星數部分
describe("the stars of an area", () => {
  const starAt = (index: number) => ({
    levelBonus: index * 10,
    experienceMultiplier: 1 + index / 10,
    liberation: { title: `第 ${index + 1} 星`, kills: [], deliver: [] },
  })
  const fiveStars = [firstStar, ...[1, 2, 3, 4].map(starAt)]

  const openCentral = async (
    stars: AreaDto["stars"],
    routes: Record<string, unknown> = {},
  ): Promise<{ calls: FetchCall[]; dialog: HTMLElement }> => {
    const calls = renderPage("/areas", {
      "GET /admin/content/areas": [{ ...areas[0]!, stars }, areas[1]!],
      ...routes,
    })
    return { calls, dialog: await openEdit("central") }
  }

  it("shows the first star without editing it", async () => {
    const { dialog } = await openCentral([firstStar])

    expect(within(dialog).getByLabelText("第 1 星加級")).toBeDisabled()
    expect(within(dialog).getByLabelText("第 1 星加級")).toHaveValue("0")
    expect(within(dialog).getByLabelText("第 1 星經驗倍率")).toBeDisabled()
    expect(within(dialog).queryByRole("button", { name: "刪除第 1 星" })).not.toBeInTheDocument()
  })

  it("edits the two numbers of a further star", async () => {
    const { calls, dialog } = await openCentral([firstStar, starAt(1)])

    await setNumber(dialog, "第 2 星加級", "12")
    await setNumber(dialog, "第 2 星經驗倍率", "1.2")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT").stars).toEqual([
      firstStar,
      { ...starAt(1), levelBonus: 12, experienceMultiplier: 1.2 },
    ])
  })

  it("adds no sixth star and removes only the last one", async () => {
    const { calls, dialog } = await openCentral(fiveStars)

    expect(within(dialog).queryByRole("button", { name: "新增一顆星" })).not.toBeInTheDocument()
    expect(within(dialog).getAllByRole("button", { name: /^刪除第 \d 星$/ })).toHaveLength(1)
    await userEvent.click(within(dialog).getByRole("button", { name: "刪除第 5 星" }))
    expect(within(dialog).getByRole("button", { name: "刪除第 4 星" })).toBeInTheDocument()
    expect(within(dialog).getByRole("button", { name: "新增一顆星" })).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT").stars).toEqual(fiveStars.slice(0, 4))
  })

  // 規格 admin-console「Editing the liberation mission of a star」
  it("edits the liberation mission of a star", async () => {
    const { calls, dialog } = await openCentral([firstStar, starAt(1)])

    await setNumber(dialog, "第 2 星任務標題", "解放中央大陸・2 星")
    await userEvent.click(within(dialog).getByRole("button", { name: "新增第 2 星擊殺目標" }))
    await userEvent.click(within(dialog).getByRole("combobox", { name: "第 2 星擊殺怪物 1" }))
    // 任務怪平常遇不到，不能當目標
    await waitFor(() => expect(visibleOptions()).toEqual(["史萊姆", "沼澤蛙"]))
    await userEvent.click(await findOption("史萊姆"))
    await setNumber(dialog, "第 2 星擊殺數量 1", "30")
    await setNumber(dialog, "第 2 星最低怪物等級 1", "15")
    await userEvent.click(within(dialog).getByRole("button", { name: "新增第 2 星繳交道具" }))
    await chooseOption(within(dialog).getByRole("combobox", { name: "第 2 星繳交道具 1" }), "錢包")
    await setNumber(dialog, "第 2 星繳交數量 1", "5")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT").stars[1]!.liberation).toEqual({
      title: "解放中央大陸・2 星",
      kills: [{ monsterId: "monster-1", count: 30, minimumMonsterLevel: 15 }],
      deliver: [{ itemId: "item-204", quantity: 5 }],
    })
  })

  it("removes a target and a delivery and empties the minimum level", async () => {
    const liberation = {
      title: "二",
      kills: [
        { monsterId: "monster-1", count: 30, minimumMonsterLevel: 15 },
        { monsterId: "monster-2", count: 3, minimumMonsterLevel: 4 },
      ],
      deliver: [{ itemId: "item-204", quantity: 5 }],
    }
    const { calls, dialog } = await openCentral([firstStar, { ...starAt(1), liberation }])

    await userEvent.click(within(dialog).getByRole("button", { name: "刪除第 2 星擊殺目標 1" }))
    await userEvent.clear(within(dialog).getByLabelText("第 2 星最低怪物等級 1"))
    await userEvent.click(within(dialog).getByRole("button", { name: "刪除第 2 星繳交道具 1" }))
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT").stars[1]!.liberation).toEqual({
      title: "二",
      kills: [{ monsterId: "monster-2", count: 3, minimumMonsterLevel: null }],
      deliver: [],
    })
  })

  // 規格 admin-console「The first star has no liberation mission」
  it("offers no liberation mission on the first star", async () => {
    const { dialog } = await openCentral([firstStar, starAt(1)])

    expect(within(dialog).getByLabelText("第 2 星任務標題")).toBeInTheDocument()
    expect(within(dialog).queryByLabelText("第 1 星任務標題")).not.toBeInTheDocument()
    expect(within(dialog).queryByRole("button", { name: /第 1 星/ })).not.toBeInTheDocument()
  })

  // 規格 admin-console「Adding a star to an area」；新的星要先填好解放任務才存得了
  it("adds a star with its liberation mission", async () => {
    const { calls, dialog } = await openCentral([firstStar])

    await userEvent.click(within(dialog).getByRole("button", { name: "新增一顆星" }))
    await setNumber(dialog, "第 2 星加級", "12")
    await setNumber(dialog, "第 2 星經驗倍率", "1.2")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))
    expect(await within(dialog).findByText("請填寫第 2 星任務標題")).toBeInTheDocument()
    expect(lastBody(calls, "PUT")).toBeUndefined()
    await setNumber(dialog, "第 2 星任務標題", "解放中央大陸・2 星")
    await userEvent.click(within(dialog).getByRole("button", { name: "新增第 2 星擊殺目標" }))
    await chooseOption(
      within(dialog).getByRole("combobox", { name: "第 2 星擊殺怪物 1" }),
      "史萊姆",
    )
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<AreaDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<AreaDto>(calls, "PUT").stars).toEqual([
      firstStar,
      {
        levelBonus: 12,
        experienceMultiplier: 1.2,
        liberation: {
          title: "解放中央大陸・2 星",
          kills: [{ monsterId: "monster-1", count: 1, minimumMonsterLevel: null }],
          deliver: [],
        },
      },
    ])
  })

  // 「The server rejects a broken star」：API 拒絕存檔，或存了之後草稿不能用
  it("shows the error the server reports for the area", async () => {
    const message = "第 2 星的 levelBonus 必須在 0～200，不能比前一星低"
    const { dialog } = await openCentral([firstStar, starAt(1)], {
      "PUT /admin/content/areas/central": respond(400, { field: "stars[1].levelBonus", message }),
    })

    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    expect(await within(dialog).findByText(`stars[1].levelBonus：${message}`)).toBeInTheDocument()
  })

  it("shows the draft error that names the area", async () => {
    const error = "區域 central 第 2 星的擊殺目標在這個大區 1 星時遇不到：monster-1"
    let saved = false
    const { dialog } = await openCentral([firstStar], {
      "GET /admin/draft": () =>
        saved ? { exists: true, valid: false, error } : { exists: false, valid: true, error: null },
      "PUT /admin/content/areas/central": () => {
        saved = true
        return { exists: true, valid: false, error }
      },
    })

    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    expect(await screen.findByText(new RegExp(error))).toBeInTheDocument()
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

  // 規格 admin-console「Level bounds of a drop」的地點部分
  it("saves the level bounds of a drop of the place", async () => {
    const calls = renderPage("/places")
    const dialog = await openEdit("1")

    await setNumber(dialog, "掉落等級下限 1", "3")
    await setNumber(dialog, "掉落等級上限 1", "12")
    await userEvent.click(within(dialog).getByRole("button", { name: "儲存" }))

    await waitFor(() => expect(lastBody<PlaceDto>(calls, "PUT")).toBeDefined())
    expect(lastBody<PlaceDto>(calls, "PUT").drops).toEqual([
      { itemId: "item-7", dropRarity: 40, minimumMonsterLevel: 3, maximumMonsterLevel: 12 },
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
