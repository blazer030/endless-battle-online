import { screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { InnVo } from "../../game/inn"
import { PollIntervalMilliseconds } from "../../motion/timings"
import {
  allShown,
  at,
  bunkUntil,
  buttonTexts,
  click,
  createApi,
  innWith,
  panel,
  renderInn,
  shown,
  wait,
} from "./innScreenTesting"

// 旅館的入口、換頁與讀取（規格 inn-screen）

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(8, 1))
})

afterEach(() => {
  vi.useRealTimers()
})

test("入口的招呼看有沒有入住", async () => {
  await renderInn({ api: createApi(innWith(bunkUntil(at(9, 43)))) })

  expect(screen.getByText("瑪莎")).toBeInTheDocument()
  expect(shown("status").textContent).toBe("房間還幫你留著呢。\n今天想做什麼？")
  expect(buttonTexts()).toEqual(["市集", "客房", "自動住宿"])
})

test("沒有入住時說歡迎光臨", async () => {
  await renderInn()

  expect(shown("status").textContent).toBe("歡迎光臨暖爐亭！\n今天想做什麼？")
})

test("選了客房換成面板，返回再回到入口", async () => {
  const { onBack } = await renderInn()

  await click("客房")

  expect(panel()).toHaveAccessibleName("客房")
  expect(allShown("button", { name: "自動住宿" })).toEqual([])
  await click("旅館")
  expect(allShown("region")).toEqual([])
  expect(shown("status").textContent).toBe("還有什麼要幫忙的嗎？")
  expect(buttonTexts()).toEqual(["市集", "客房", "自動住宿"])

  await click("市集")
  expect(onBack).toHaveBeenCalledTimes(1)
})

test("選了自動住宿換成那個面板", async () => {
  await renderInn()

  await click("自動住宿")

  expect(panel()).toHaveAccessibleName("自動住宿")
})

test("讀取中入口照樣能用，面板是空白列", async () => {
  const api = createApi()
  let answer: (inn: InnVo) => void = () => {}
  vi.mocked(api.getInn).mockReturnValue(new Promise((resolve) => (answer = resolve)))
  await renderInn({ api })
  expect(shown("status", "讀取中")).toBeInTheDocument()

  await click("客房")

  expect(shown("status")).toHaveAccessibleName("讀取中")
  expect(panel().querySelector("[data-testid=placeholder-rows]")).not.toBeNull()

  answer(innWith(null))
  await wait(0)

  expect(allShown("status", { name: "讀取中" })).toEqual([])
  expect(panel().querySelectorAll("li")).toHaveLength(6)
})

const failingOnce = () => {
  const api = createApi()
  vi.mocked(api.getInn).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  return api
}

// 規格 action-feedback「An inn load failure is announced by the dialogue box」也在這裡
test("讀取失敗由瑪莎說，不開彈窗", async () => {
  await renderInn({ api: failingOnce() })

  expect(shown("alert").textContent).toBe("讀取失敗登記簿不知道放哪了，\n我再找找。")
  expect(buttonTexts()).toEqual(["再試一次", "回市集"])
  expect(screen.queryByRole("alertdialog")).toBeNull()
})

test("再試一次重新讀取，又失敗就再說一次", async () => {
  const api = failingOnce()
  vi.mocked(api.getInn).mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await renderInn({ api })

  await click("再試一次")

  expect(shown("alert")).toHaveTextContent("讀取失敗")
  await click("再試一次")
  expect(allShown("alert")).toEqual([])
  await click("客房")
  expect(panel().querySelectorAll("li")).toHaveLength(6)
  expect(api.getInn).toHaveBeenCalledTimes(3)
})

test("在面板上讀取失敗也由瑪莎說，後面維持讀取中的樣子", async () => {
  const api = createApi()
  let fail = () => {}
  vi.mocked(api.getInn).mockReturnValueOnce(
    new Promise((_, reject) => (fail = () => reject(new TypeError("Failed to fetch")))),
  )
  await renderInn({ api })
  await click("客房")

  fail()
  await wait(0)

  expect(buttonTexts()).toEqual(["再試一次", "回市集"])
  await click("再試一次")
  expect(panel().querySelectorAll("li")).toHaveLength(6)
})

test("讀取失敗後可以回市集", async () => {
  const { onBack } = await renderInn({ api: failingOnce() })

  await click("回市集")

  expect(onBack).toHaveBeenCalledTimes(1)
})

test("旅館開著時不送冒險請求", async () => {
  const { api } = await renderInn()

  await wait(PollIntervalMilliseconds * 5)

  expect(api.advance).not.toHaveBeenCalled()
})
