import { screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { InnBookVo, InnVo } from "../../game/inn"
import { makeCharacter } from "../../test/fixtures"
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
  rooms,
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

// 存門檻會結算冒險，回來的角色可能升級了；房價與住宿費跟著等級走
const pricierInn = InnVo.create({
  rooms: rooms.map((room) => ({ ...room, price: room.price + 250 })),
  lodging: null,
  restFee: 1200,
})
const saveAndReachLevel = async (level: number, api = createApi()) => {
  vi.mocked(api.updateSettings).mockResolvedValue(makeCharacter({ level, money: 1000 }))
  await renderInn({ api })
  await click("自動住宿")
  await click("HP 門檻增加")
  await click("確認")
  return api
}
const goToRooms = async () => {
  await click("繼續")
  await click("旅館")
  await click("客房")
}

test("存門檻後升級了，在背景重讀房價與住宿費", async () => {
  const api = createApi()
  let answer: (inn: InnVo) => void = () => {}
  vi.mocked(api.getInn)
    .mockResolvedValueOnce(innWith(null))
    .mockReturnValueOnce(new Promise((resolve) => (answer = resolve)))
  await saveAndReachLevel(9, api)
  await wait(1000)
  expect(screen.queryByRole("status", { name: "等待中" })).toBeNull()
  expect(shown("status")).toHaveTextContent("設定好了")

  answer(pricierInn)
  await wait(0)

  expect(screen.getByTestId("rest-fee")).toHaveTextContent("一次 1,200 起")
  await goToRooms()
  expect(shown("button", /鬥士通鋪/)).toHaveTextContent("550")
})

test("等級沒變就不重讀", async () => {
  const api = await saveAndReachLevel(6)

  expect(api.getInn).toHaveBeenCalledTimes(1)
})

test("背景重讀失敗：維持原樣，也不說失敗", async () => {
  const api = createApi()
  vi.mocked(api.getInn)
    .mockResolvedValueOnce(innWith(null))
    .mockRejectedValueOnce(new TypeError("Failed to fetch"))
  await saveAndReachLevel(9, api)

  expect(api.getInn).toHaveBeenCalledTimes(2)
  expect(allShown("alert")).toEqual([])
  await goToRooms()
  expect(shown("button", /鬥士通鋪/)).toHaveTextContent("300")
})

test("重讀還沒回來就入住：新的入住不被舊清單蓋掉，確認中的價錢也跟著換", async () => {
  const api = createApi()
  let answer: (inn: InnVo) => void = () => {}
  vi.mocked(api.getInn)
    .mockResolvedValueOnce(innWith(null))
    .mockReturnValueOnce(new Promise((resolve) => (answer = resolve)))
  vi.mocked(api.bookInn).mockResolvedValue(
    InnBookVo.create({
      character: makeCharacter({ level: 9, money: 700 }),
      lodging: bunkUntil(at(16, 1)),
      cost: 300,
    }),
  )
  await saveAndReachLevel(9, api)
  await goToRooms()
  await click(/鬥士通鋪/)
  await click(/入住/)
  await click("繼續")
  await click(/鬥士通鋪/)
  expect(shown("button", /入住/)).toHaveTextContent("300")

  answer(pricierInn)
  await wait(0)

  expect(shown("button", /入住/)).toHaveTextContent("550")
  await click("取消")
  expect(shown("button", /鬥士通鋪/)).toHaveTextContent("入住中")
})
