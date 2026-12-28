import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { CharacterVo } from "../../game/character"
import {
  MercenaryHireVo,
  type MercenaryCatalogueEntry,
  type MercenaryContract,
} from "../../game/mercenaries"
import {
  makeCharacter,
  makeMercenaryOverview,
  makePets,
  makePlace,
  makeStars,
  makeWorld,
} from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { HallPage } from "./HallPage"
import { createCompanionsApi, fighting } from "./testing"
import { pressBack } from "../../test/deviceBack"

const grade = (
  id: string,
  name: string,
  price: number | null,
  fights: number,
  share: [number, number, number],
  deathCost: number,
): MercenaryCatalogueEntry => ({
  id,
  name,
  price,
  fights,
  moneyPercent: share[0],
  dropPercent: share[1],
  experiencePercent: share[2],
  deathCost,
})

// 假的名冊：三級用金錢僱用、兩級只能用勳章兌換
const catalogue = [
  grade("mercenary-1", "F級傭兵", 300, 800, [20, 25, 60], 6),
  grade("mercenary-2", "E級傭兵", 200_000, 700, [35, 40, 70], 5),
  grade("mercenary-3", "D級傭兵", 3_000_000, 750, [45, 50, 80], 4),
  grade("mercenary-4", "C級傭兵", null, 600, [65, 70, 90], 3),
  grade("mercenary-5", "B級傭兵", null, 650, [75, 80, 95], 2),
]

const contract = (overrides: Partial<MercenaryContract> = {}): MercenaryContract => ({
  ...fighting,
  mercenaryId: "mercenary-1",
  remaining: 640,
  ...overrides,
})

const overview = (current: MercenaryContract | null) =>
  makeMercenaryOverview({ catalogue, contract: current })

const Harness = ({
  api,
  initial,
  onBack,
}: {
  api: ReturnType<typeof createCompanionsApi>
  initial: CharacterVo
  onBack: () => void
}) => {
  const [current, setCurrent] = useState(initial)
  return (
    <StageContext value={{ height: 624, scale: 1 }}>
      <HallPage api={api} character={current} onCharacterChange={setCurrent} onBack={onBack} />
    </StageContext>
  )
}

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const renderHall = async ({
  current = null as MercenaryContract | null,
  money = 1000,
  api = createCompanionsApi(makePets([]), overview(current)),
  onBack = vi.fn() as () => void,
} = {}) => {
  render(<Harness api={api} initial={makeCharacter({ money })} onBack={onBack} />)
  await flush()
  return api
}

const note = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}`) })
const sheet = () => screen.getByRole("dialog", { name: /級傭兵|冒險地/ })
const say = () => screen.getAllByRole("status").at(-1)!

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  vi.useRealTimers()
})

// 規格 companions-screen：prices 表與勳章
test("RosterShowsPricesAndMedals", async () => {
  await renderHall({ money: 50_000 })

  expect(screen.getByRole("region", { name: "櫃檯" })).toHaveTextContent("契約 0 / 1")
  const roster = screen.getByRole("list", { name: "傭兵名冊" })
  expect(within(roster).getAllByRole("button")).toHaveLength(5)
  expect(note("F級傭兵")).toHaveTextContent("300")
  expect(note("E級傭兵")).toHaveTextContent("20萬")
  expect(note("D級傭兵")).toHaveTextContent("300萬")
  expect(note("E級傭兵").querySelector("[data-short='true']")).not.toBeNull()
  const medals = note("C級傭兵").querySelectorAll("img[data-asset]")
  expect([...medals].map((image) => image.getAttribute("data-asset"))).toEqual([
    "items/item-1304",
    "items/item-1305",
  ])
})

// 規格 companions-screen：Mercenary hall——錢不夠、已有契約時印章停用
test("HireSheetDisablesWithoutMoneyOrWithContract", async () => {
  await renderHall({ money: 200 })

  fireEvent.click(note("F級傭兵"))
  expect(within(sheet()).getByRole("button", { name: "僱用" })).toBeDisabled()
  expect(within(sheet()).getByRole("button", { name: "僱用" })).not.toHaveAttribute(
    "aria-describedby",
  )
  expect(within(sheet()).getByText("可戰鬥 800 次")).toBeInTheDocument()
})

test("HireSheetWithContractExplainsAndDisables", async () => {
  await renderHall({ current: contract(), money: 1_000_000 })

  fireEvent.click(note("E級傭兵"))
  const seal = within(sheet()).getByRole("button", { name: "僱用" })
  expect(seal).toBeDisabled()
  expect(sheet()).toHaveTextContent("已經和葛雷簽約了，一次只能僱用一位")
  // 停用的原因要讓螢幕閱讀器跟著按鈕念出來
  expect(seal).toHaveAccessibleDescription("已經和葛雷簽約了，一次只能僱用一位")
})

test("HonourOnlyHasNoSeal", async () => {
  await renderHall({ money: 10_000_000 })

  fireEvent.click(note("C級傭兵"))
  expect(within(sheet()).queryByRole("button", { name: "僱用" })).not.toBeInTheDocument()
  expect(sheet()).toHaveTextContent("只能在勳章所兌換")
})

// 規格 companions-screen：lines 表的僱用
test("HiringIsSpokenInTheHeader", async () => {
  const api = await renderHall()
  vi.mocked(api.hireMercenary).mockResolvedValue(
    MercenaryHireVo.create({
      mercenaries: overview(
        contract({
          name: "F級傭兵",
          remaining: 800,
          fighting: false,
          placeId: null,
          placeName: null,
        }),
      ),
      character: makeCharacter({ money: 500 }),
    }),
  )

  fireEvent.click(note("F級傭兵"))
  fireEvent.click(within(sheet()).getByRole("button", { name: "僱用" }))
  await flush()

  expect(api.hireMercenary).toHaveBeenCalledWith("mercenary-1")
  expect(screen.queryByRole("dialog", { name: /級傭兵/ })).not.toBeInTheDocument()
  expect(say()).toHaveTextContent("契約簽好了，F級傭兵歸你使喚。")
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("500")
})

// 規格 companions-screen：Quick hiring shows no ink dots
test("HallPage_QuickHiringShowsNoInkDots", async () => {
  const api = await renderHall()
  vi.mocked(api.hireMercenary).mockResolvedValue(
    MercenaryHireVo.create({
      mercenaries: overview(
        contract({
          name: "F級傭兵",
          remaining: 800,
          fighting: false,
          placeId: null,
          placeName: null,
        }),
      ),
      character: makeCharacter({ money: 500 }),
    }),
  )

  fireEvent.click(note("F級傭兵"))
  fireEvent.click(within(sheet()).getByRole("button", { name: "僱用" }))
  expect(document.querySelector(".action-wait")).not.toBeNull()
  expect(within(sheet()).getByRole("button", { name: "僱用" })).toBeEnabled()
  await flush()

  expect(document.querySelector(".action-wait")).toBeNull()
  expect(screen.queryByRole("status", { name: "等待中" })).not.toBeInTheDocument()
  expect(say()).toHaveTextContent("契約簽好了，F級傭兵歸你使喚。")
})

// 規格 companions-screen：Keepers speak——羊皮紙打開時在羊皮紙裡說
test("SecondHireRejectionIsSpokenInTheSheet", async () => {
  const api = await renderHall({ money: 1000 })
  vi.mocked(api.hireMercenary).mockRejectedValue(new ApiError(400, ["MERCENARY_HIRED"]))

  fireEvent.click(note("F級傭兵"))
  fireEvent.click(within(sheet()).getByRole("button", { name: "僱用" }))
  await flush()

  expect(within(sheet()).getByRole("alert")).toHaveTextContent("一次只接一份契約")
  expect(within(sheet()).getByRole("alert")).toHaveClass("keeper-say--failed")
})

// 規格 companions-screen：Mercenary hall——剩餘次數條的總數是名冊次數
test("ContractShowsRemainingOutOfCatalogueFights", async () => {
  await renderHall({ current: contract({ remaining: 400 }) })

  const card = screen.getByRole("region", { name: "契約" })
  expect(card).toHaveTextContent("葛雷")
  expect(card).toHaveTextContent("戰鬥中")
  expect(card).toHaveTextContent("400")
  expect(card).toHaveTextContent("/ 800")
  expect(within(card).getByRole("progressbar", { name: "剩餘次數" })).toHaveStyle({ width: "50%" })
  expect(card).toHaveTextContent("迷霧森林")
  expect(card).toHaveTextContent("−6")
  expect(note("F級傭兵")).toHaveTextContent("僱用中")
  expect(screen.getByRole("region", { name: "櫃檯" })).toHaveTextContent("契約 1 / 1")
})

// 假的世界：兩個大區、三個地點
const testAreas: [string, string[]][] = [
  ["測試平原", ["青草坡", "碎石溪"]],
  ["測試高地", ["風吼崖"]],
]

const testWorld = () => {
  let id = 0
  return testAreas.map(([name, places]) => ({
    id: name,
    name,
    stars: makeStars(),
    liberation: null,
    places: places.map((place) => {
      id += 1
      return makePlace({ id, name: place })
    }),
  }))
}

// 規格 companions-screen：Deployable places
test("DeploySheetListsEveryPlaceByContinent", async () => {
  const api = await renderHall({
    current: contract({ fighting: false, placeId: null, placeName: null }),
  })
  vi.mocked(api.getWorld).mockResolvedValue(testWorld())

  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  await flush()

  expect(api.getWorld).toHaveBeenCalled()
  const places = within(sheet()).getByRole("group", { name: "冒險地" })
  for (const [area] of testAreas) expect(within(places).getByText(area)).toBeInTheDocument()
  expect(within(places).getAllByRole("button")).toHaveLength(3)
  expect(within(places).getByRole("button", { name: /^青草坡/ })).toHaveTextContent("Lv 1–10")
  expect(within(places).getByRole("button", { name: /^風吼崖/ })).toBeInTheDocument()
})

// 規格 companions-screen：lines 表的派遣與召回
test("DeployAndRestAreSpoken", async () => {
  const resting = contract({ fighting: false, placeId: null, placeName: null })
  const api = await renderHall({ current: resting })
  vi.mocked(api.deployMercenary).mockResolvedValue(
    overview(contract({ placeId: 1, placeName: "中央平原" })),
  )

  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  await flush()
  fireEvent.click(within(sheet()).getByRole("button", { name: /^中央平原/ }))
  fireEvent.click(within(sheet()).getByRole("button", { name: "出發" }))
  await flush()

  expect(api.deployMercenary).toHaveBeenCalledWith(1)
  expect(say()).toHaveTextContent("葛雷往中央平原出發了。")

  vi.mocked(api.restMercenary).mockResolvedValue(overview(resting))
  fireEvent.click(screen.getByRole("button", { name: "召回休息" }))
  await flush()
  expect(say()).toHaveTextContent("葛雷回來歇口氣了。")
})

// 規格 companions-screen：lines 表的解約
test("DismissNeedsConfirmation", async () => {
  const api = await renderHall({ current: contract() })
  vi.mocked(api.dismissMercenary).mockResolvedValue(overview(null))

  fireEvent.click(screen.getByRole("button", { name: "解約" }))
  expect(api.dismissMercenary).not.toHaveBeenCalled()
  fireEvent.click(screen.getByRole("button", { name: "確定解約" }))
  await flush()

  expect(api.dismissMercenary).toHaveBeenCalled()
  expect(say()).toHaveTextContent("葛雷的契約，我收回來了。")
  expect(screen.queryByRole("region", { name: "契約" })).not.toBeInTheDocument()
})

// 規格 companions-screen：傭兵改名 n / 8
test("RenameMercenaryCountsToEight", async () => {
  const api = await renderHall({ current: contract() })
  vi.mocked(api.renameMercenary).mockResolvedValue(overview(contract({ name: "老葛" })))

  fireEvent.click(screen.getByRole("button", { name: "改名" }))
  const input = screen.getByRole("textbox", { name: "傭兵名字" })
  fireEvent.change(input, { target: { value: "老葛" } })
  expect(screen.getByText("2 / 8")).toBeInTheDocument()
  fireEvent.click(screen.getByRole("button", { name: "確定" }))
  await flush()

  expect(api.renameMercenary).toHaveBeenCalledWith("老葛")
  expect(say()).toHaveTextContent("老葛？行，名冊上改好了。")
})

// 規格 companions-screen：Companions load failure（傭兵所）——共用的讀取失敗彈窗（關閉），背後只有空名冊，巴頓不說話
test("a failed load shows the load failure popup and 關閉 returns to the entrance", async () => {
  const api = createCompanionsApi(makePets([]), overview(contract()))
  vi.mocked(api.getMercenaries).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  const onBack = vi.fn()
  await renderHall({ api, onBack })

  const popup = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(screen.queryByRole("alert")).not.toBeInTheDocument()
  expect(screen.queryByText("嘖，名冊一時翻不到……")).not.toBeInTheDocument()
  expect(screen.queryByRole("list", { name: "傭兵名冊" })).not.toBeInTheDocument()
  expect(screen.getByRole("region", { name: "櫃檯" })).not.toHaveTextContent("契約")

  fireEvent.click(within(popup).getByRole("button", { name: "關閉" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("retry on the hall load failure popup shows the roster", async () => {
  const api = createCompanionsApi(makePets([]), overview(contract()))
  vi.mocked(api.getMercenaries).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await renderHall({ api })

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })
  await flush()

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.getByRole("list", { name: "傭兵名冊" })).toBeInTheDocument()
  expect(screen.getByRole("region", { name: "契約" })).toBeInTheDocument()
})

const closePopup = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(150)
  })

// 規格 companions-screen：Deploy place list load failure——共用的讀取失敗彈窗（關閉），清單空著、出發停用，巴頓不說話
test("a failed place list shows the load failure popup and 關閉 closes the deploy sheet", async () => {
  const api = await renderHall({
    current: contract({ fighting: false, placeId: null, placeName: null }),
  })
  vi.mocked(api.getWorld).mockRejectedValueOnce(new TypeError("Failed to fetch"))

  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  await flush()

  const popup = screen.getByRole("alertdialog", { name: "讀取失敗" })
  expect(
    within(popup)
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["關閉", "再試一次"])
  expect(within(sheet()).queryByRole("alert")).not.toBeInTheDocument()
  expect(within(sheet()).queryByRole("status")).not.toBeInTheDocument()
  expect(within(sheet()).getByRole("button", { name: "出發" })).toBeDisabled()
  expect(
    within(within(sheet()).getByRole("group", { name: "冒險地" })).queryAllByRole("button"),
  ).toHaveLength(0)

  fireEvent.click(within(popup).getByRole("button", { name: "關閉" }))
  await closePopup()

  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  expect(screen.queryByRole("dialog", { name: "冒險地" })).not.toBeInTheDocument()
})

// 重試又失敗：彈窗要換成新的一個，再按「再試一次」仍會重讀
test("a place list that fails again can be retried again", async () => {
  const api = await renderHall({
    current: contract({ fighting: false, placeId: null, placeName: null }),
  })
  vi.mocked(api.getWorld)
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  await flush()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  expect(screen.getByRole("alertdialog", { name: "讀取失敗" })).not.toHaveClass("popup--closing")
  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  expect(api.getWorld).toHaveBeenCalledTimes(3)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
})

test("retry on the place list popup lists the places", async () => {
  const api = await renderHall({
    current: contract({ fighting: false, placeId: null, placeName: null }),
  })
  vi.mocked(api.getWorld).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  await flush()

  fireEvent.click(screen.getByRole("button", { name: "再試一次" }))
  await closePopup()
  await flush()

  expect(api.getWorld).toHaveBeenCalledTimes(2)
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
  const places = within(sheet()).getByRole("group", { name: "冒險地" })
  expect(within(places).getByText("中央大陸")).toBeInTheDocument()
})

// 冒險地清單晚回來時，已經換成的僱用詳情不被蓋掉，也不出現它的錯誤台詞
test.each([
  ["resolves", true],
  ["rejects", false],
])("LateDeployPlacesDoNotReplaceTheHireSheet %s", async (_, succeeds) => {
  const api = await renderHall({
    current: contract({ fighting: false, placeId: 1, placeName: "中央平原" }),
    money: 1_000_000,
  })
  let settle: () => void = () => {}
  vi.mocked(api.getWorld).mockReturnValueOnce(
    new Promise((resolve, reject) => {
      settle = () => (succeeds ? resolve(makeWorld()) : reject(new TypeError("Failed to fetch")))
    }),
  )

  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  fireEvent.click(within(sheet()).getByRole("button", { name: "關閉" }))
  fireEvent.click(note("E級傭兵"))
  settle()
  await flush()

  expect(screen.getByRole("dialog", { name: "E級傭兵" })).toBeInTheDocument()
  expect(screen.queryByRole("dialog", { name: "冒險地" })).not.toBeInTheDocument()
  expect(within(sheet()).queryByRole("status")).not.toBeInTheDocument()
  expect(screen.queryByRole("alertdialog", { name: "讀取失敗" })).not.toBeInTheDocument()
})

// 派遣送出後換開了僱用詳情：回應回來時不關掉它，也不在它裡面說派遣的結果
test.each([
  ["succeeds", true],
  ["fails", false],
])("LateDeployLeavesTheNewSheetAlone %s", async (_, succeeds) => {
  const resting = contract({ fighting: false, placeId: null, placeName: null })
  const api = await renderHall({ current: resting, money: 1_000_000 })
  let settle: () => void = () => {}
  vi.mocked(api.deployMercenary).mockReturnValueOnce(
    new Promise((resolve, reject) => {
      settle = () =>
        succeeds
          ? resolve(overview(contract({ placeId: 1, placeName: "中央平原" })))
          : reject(new ApiError(400, ["PLACE_UNKNOWN"]))
    }),
  )

  fireEvent.click(screen.getByRole("button", { name: "派遣" }))
  await flush()
  fireEvent.click(within(sheet()).getByRole("button", { name: /^中央平原/ }))
  fireEvent.click(within(sheet()).getByRole("button", { name: "出發" }))
  fireEvent.click(within(sheet()).getByRole("button", { name: "關閉" }))
  fireEvent.click(note("E級傭兵"))
  settle()
  await flush()

  const hireSheet = screen.getByRole("dialog", { name: "E級傭兵" })
  expect(within(hireSheet).queryByRole("status")).not.toBeInTheDocument()
})

// 僱用送出後換開了別張便條：回應回來時那張還開著
test("LateHireLeavesTheNewSheetOpen", async () => {
  const api = await renderHall({ money: 1_000_000 })
  let finish: () => void = () => {}
  vi.mocked(api.hireMercenary).mockReturnValueOnce(
    new Promise((resolve) => {
      finish = () =>
        resolve(
          MercenaryHireVo.create({
            mercenaries: overview(contract({ name: "F級傭兵", fighting: false })),
            character: makeCharacter({ money: 999_500 }),
          }),
        )
    }),
  )

  fireEvent.click(note("F級傭兵"))
  fireEvent.click(within(sheet()).getByRole("button", { name: "僱用" }))
  fireEvent.click(within(sheet()).getByRole("button", { name: "關閉" }))
  fireEvent.click(note("E級傭兵"))
  finish()
  await flush()

  expect(screen.getByRole("dialog", { name: "E級傭兵" })).toBeInTheDocument()
  expect(screen.getByLabelText("持有金錢")).toHaveTextContent("999,500")
})

// 等待時按鈕維持原樣、點擊由等待層擋住；鍵盤按到別的按鈕也不換畫面
test("HallPage_WaitingIgnoresOtherButtons", async () => {
  const api = await renderHall({ current: contract() })
  vi.mocked(api.restMercenary).mockReturnValue(new Promise(() => undefined))

  fireEvent.click(screen.getByRole("button", { name: "召回休息" }))
  fireEvent.click(screen.getByRole("button", { name: "解約" }))
  fireEvent.click(screen.getByRole("button", { name: "改名" }))

  expect(screen.queryByRole("button", { name: "確定解約" })).not.toBeInTheDocument()
  expect(screen.queryByRole("textbox", { name: "傭兵名字" })).not.toBeInTheDocument()
})

// 規格 device-back-key：羊皮紙一直掛著，打開時才算一層
test("HallPage_DeviceBackAtTheHireSheet_ClosesItThenLeaves", async () => {
  const onBack = vi.fn()
  await renderHall({ onBack })
  fireEvent.click(note("F級傭兵"))
  expect(sheet()).toBeInTheDocument()

  pressBack()
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  expect(onBack).not.toHaveBeenCalled()

  pressBack()
  expect(onBack).toHaveBeenCalledTimes(1)
})

test.each([
  { open: "解約", opened: () => screen.queryByRole("button", { name: "確定解約" }) },
  { open: "改名", opened: () => screen.queryByRole("textbox", { name: "傭兵名字" }) },
])("HallPage_DeviceBack_ReturnsToTheContract（$open）", async ({ open, opened }) => {
  const onBack = vi.fn()
  const api = await renderHall({ current: contract(), onBack })
  fireEvent.click(screen.getByRole("button", { name: open }))
  expect(opened()).toBeInTheDocument()

  pressBack()

  expect(opened()).not.toBeInTheDocument()
  expect(api.dismissMercenary).not.toHaveBeenCalled()
  expect(onBack).not.toHaveBeenCalled()
})
