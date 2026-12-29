import { fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import type { CompanionsOrigin } from "../../game/companionsPlaces"
import type { PetsVo } from "../../game/pets"
import { pressBack } from "../../test/deviceBack"
import { makeMercenaryOverview, makePet, makePets } from "../../test/fixtures"
import {
  allShown,
  click,
  isPanelShown,
  openStable,
  renderCompanions,
  shown,
  speech,
  wait,
} from "./companionsScreenTesting"
import { createCompanionsApi, fighting } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const breeze = makePet({ id: 1, name: "小風", level: 12 })
const bubble = makePet({ id: 2, name: "泡泡", level: 2 })
const open = (origin?: CompanionsOrigin) =>
  renderCompanions({
    api: createCompanionsApi(
      makePets([breeze, bubble]),
      makeMercenaryOverview({ contract: { ...fighting, fighting: false } }),
    ),
    origin,
  })
const goBack = async () => {
  const outcome = pressBack()
  await wait()
  return outcome
}
const unreachable = () => new TypeError("Failed to fetch")

// 規格 device-back-key「The back key takes one step back on the topmost layer」
describe("一次退一步", () => {
  test("獸欄：餵果實→資訊→清單→入口→城門", async () => {
    const { onBack } = await open()
    await openStable()
    await click("小風 Lv 12")
    await click("餵果實")

    await goBack()
    expect(isPanelShown("小風")).toBe(true)
    await goBack()
    expect(shown("button", "泡泡 Lv 2")).toBeInTheDocument()
    await goBack()
    expect(isPanelShown("同伴")).toBe(true)
    expect(onBack).not.toHaveBeenCalled()
    await goBack()
    expect(onBack).toHaveBeenCalledOnce()
  })

  // 招呼等同點背景
  test("米菈的招呼：看清單", async () => {
    await open()
    await click("獸欄")

    await goBack()
    expect(speech()).toBe("")
    expect(shown("button", "小風 Lv 12")).toBeInTheDocument()
  })

  // 巴頓的選單不算一層
  test("傭兵所：冒險地→契約→巴頓→入口", async () => {
    await open()
    await click("傭兵所")
    await click("契約")
    await click("派遣")

    await goBack()
    expect(isPanelShown("葛雷")).toBe(true)
    await goBack()
    expect(speech()).toContain("葛雷在後頭磨刀")
    await goBack()
    expect(isPanelShown("同伴")).toBe(true)
  })

  test.each<CompanionsOrigin>(["bag", "missions", "honour"])(
    "從 %s 直接打開的回到那裡",
    async (origin) => {
      const { onBack } = await open(origin)

      await goBack()
      expect(onBack).toHaveBeenCalledOnce()
    },
  )
})

describe("米菈與巴頓在說話", () => {
  // 「A keeper's question」
  test.each(["放生", "改名"])("%s的問題等同取消", async (action) => {
    const { api } = await open("bag")
    await click("小風 Lv 12")
    await click(action)
    expect(speech()).not.toBe("")

    await goBack()
    expect(speech()).toBe("")
    expect(isPanelShown("小風")).toBe(true)
    expect(api.releasePet).not.toHaveBeenCalled()
  })

  test("解約的問題等同取消", async () => {
    const { api } = await open("honour")
    await click("解約")

    await goBack()
    expect(speech()).toBe("")
    expect(api.dismissMercenary).not.toHaveBeenCalled()
  })

  test("結果等同點背景", async () => {
    const { api } = await open("bag")
    vi.mocked(api.carryPet).mockResolvedValue(makePets([{ ...breeze, carried: true }, bubble]))
    await click("小風 Lv 12")
    await click("攜帶")
    expect(speech()).not.toBe("")

    await goBack()
    expect(speech()).toBe("")
    expect(isPanelShown("小風")).toBe(true)
  })

  test("讀取失敗等同「回…」，不重讀", async () => {
    const api = createCompanionsApi()
    vi.mocked(api.getPets).mockRejectedValue(unreachable())
    const { onBack } = await renderCompanions({ api, origin: "bag" })

    await goBack()
    expect(onBack).toHaveBeenCalledOnce()
    expect(api.getPets).toHaveBeenCalledOnce()
  })
})

// 規格「The back key does nothing when there is no step back」
test("送出中沒有反應，回來照常說結果", async () => {
  const { api, onBack } = await open("bag")
  let answer: (pets: PetsVo) => void = () => {}
  vi.mocked(api.carryPet).mockReturnValue(new Promise((resolve) => (answer = resolve)))
  await click("小風 Lv 12")
  await click("攜帶")

  await goBack()
  expect(isPanelShown("小風")).toBe(true)
  expect(onBack).not.toHaveBeenCalled()

  answer(makePets([{ ...breeze, carried: true }, bubble]))
  await wait(1000)
  expect(speech()).toContain("小風")
})

// 規格 action-feedback「Loading and failures are announced」「Shared failure popup」「Shared load failure popup」
describe("失敗由管理人說，沒有彈窗", () => {
  const expectSpokenFailure = (text: string) => {
    expect(allShown("alert")).toHaveLength(1)
    expect(shown("alert")).toHaveTextContent(text)
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
  }

  test("米菈：動作失敗", async () => {
    const { api } = await open("bag")
    vi.mocked(api.carryPet).mockRejectedValue(unreachable())
    await click("小風 Lv 12")
    await click("攜帶")
    expectSpokenFailure("連線失敗")
  })

  test("巴頓：動作失敗", async () => {
    const { api } = await open("honour")
    vi.mocked(api.dismissMercenary).mockRejectedValue(unreachable())
    await click("解約")
    await click("解約")
    expectSpokenFailure("連線失敗")
  })

  test.each([
    ["getPets", "bag"],
    ["getMercenaries", "honour"],
  ] as const)("讀取失敗：%s", async (read, origin) => {
    const api = createCompanionsApi()
    vi.mocked(api[read]).mockRejectedValue(unreachable())
    await renderCompanions({ api, origin })
    expectSpokenFailure("讀取失敗")
  })

  test("成功是一般狀態訊息", async () => {
    const { api } = await open("bag")
    vi.mocked(api.renamePet).mockResolvedValue(makePets([{ ...breeze, name: "疾風" }, bubble]))
    await click("小風 Lv 12")
    await click("改名")
    fireEvent.change(shown("textbox", "名字"), { target: { value: "疾風" } })
    await click("確認")

    expect(allShown("alert")).toHaveLength(0)
    expect(shown("status")).toHaveTextContent("改名完成")
  })

  test("讀取中有一個「讀取中」，讀到就沒有", async () => {
    const api = createCompanionsApi()
    let answer: (pets: PetsVo) => void = () => {}
    vi.mocked(api.getPets).mockReturnValue(new Promise((resolve) => (answer = resolve)))
    await renderCompanions({ api, origin: "bag" })
    expect(screen.getAllByText("讀取中")).toHaveLength(1)

    answer(makePets([breeze]))
    await wait()
    expect(screen.queryByText("讀取中")).not.toBeInTheDocument()
  })
})
