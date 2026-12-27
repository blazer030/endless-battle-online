import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import { InnVo, type InnBookVo } from "../../game/inn"
import { makeCharacter } from "../../test/fixtures"
import {
  allShown,
  at,
  booked,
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

// 旅館的客房面板、訂房確認與結果（規格 inn-screen）

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(at(8, 1))
})

afterEach(() => {
  vi.useRealTimers()
})

type Options = Parameters<typeof renderInn>[0]
const openRooms = async (options: Options = {}) => {
  const rendered = await renderInn(options)
  await click("客房")
  return rendered
}
const poor = makeCharacter({ level: 6, money: 450 })
const inBunk = (endsAt = at(9, 43)) => createApi(innWith(bunkUntil(endsAt)))
const rowNames = () => [...panel().querySelectorAll("li")].map((row) => row.textContent)
const stayLine = () => within(panel()).getByTestId("stay-line").textContent
// 頂列右邊的金錢：入口以外，畫面上只有它直接寫金錢
const topBar = () => screen.getByTestId("inn-top-bar").textContent
const speech = () => shown("status").textContent

test("目前入住一行與入住中的標籤", async () => {
  await openRooms({ api: inBunk() })

  expect(stayLine()).toBe("鬥士通鋪物理傷害 ×1.05剩 01:42")
  expect(within(panel()).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "21")
  expect(rowNames()).toEqual([
    "學徒閣樓經驗 ×1.10600",
    "修練廂房熟練度 ×1.10600",
    "入住中鬥士通鋪物理傷害 ×1.05300",
    "星見塔房魔法傷害 ×1.05300",
    "鐵壁客房物理護甲 ×1.05300",
    "靜謐禱室魔法護甲 ×1.05300",
  ])
  const pictures = [...panel().querySelectorAll("[data-asset]")]
  expect(pictures.map((picture) => picture.getAttribute("data-asset"))).toEqual(
    rooms.map(({ id }) => `room-backgrounds/${id}`),
  )
})

test("不到一小時改寫分秒，每秒更新", async () => {
  await openRooms({ api: inBunk(at(8, 11)) })
  expect(stayLine()).toContain("剩 10:00")

  await wait(1000)

  expect(stayLine()).toContain("剩 09:59")
})

test("看著的時候到期，換成沒有住宿加成", async () => {
  await openRooms({ api: inBunk(new Date(at(8, 1).getTime() + 2000)) })
  expect(stayLine()).toContain("鬥士通鋪")

  await wait(2000)

  expect(stayLine()).toBe("目前沒有住宿加成")
  expect(within(panel()).queryByRole("progressbar")).toBeNull()
  expect(screen.queryByText("入住中")).toBeNull()
})

test("標題右邊寫第一間房的時長", async () => {
  const [first, ...rest] = rooms
  const inn = InnVo.create({
    rooms: [{ ...first, seconds: 27_000 }, ...rest],
    lodging: null,
    restFee: 0,
  })

  await openRooms({ api: createApi(inn) })

  expect(within(panel()).getByText("一次 7 小時 30 分")).toBeInTheDocument()
})

test("金錢不夠的房間標出來，列照樣能按", async () => {
  await openRooms({ character: poor })
  const priceOf = (name: RegExp) => within(shown("button", name)).getByTestId("room-price")

  expect(priceOf(/學徒閣樓/)).toHaveAttribute("data-short")
  expect(priceOf(/鬥士通鋪/)).not.toHaveAttribute("data-short")
  expect(shown("button", /學徒閣樓/)).toBeEnabled()
})

// 訂房確認
test("按買得起的房間先確認，還不送出", async () => {
  const { api } = await openRooms()

  await click(/學徒閣樓/)

  expect(speech()).toBe("學徒閣樓經驗 ×1.10・8 小時床已經鋪好囉，\n要住下來嗎？")
  expect(buttonTexts()).toEqual(["入住600", "取消"])
  expect(api.bookInn).not.toHaveBeenCalled()
})

test.each([
  [/學徒閣樓/, "要換過去嗎？\n鬥士通鋪就先幫你退掉囉。"],
  [/鬥士通鋪/, "還想再住一會兒？\n那就重新算時間囉。"],
])("已經有入住時按 %s", async (name, line) => {
  await openRooms({ api: inBunk() })

  await click(name)

  expect(speech()).toContain(line)
})

test("取消回到客房，什麼都沒變；有選項時按背景不動作", async () => {
  const { api } = await openRooms()
  await click(/學徒閣樓/)

  fireEvent.click(screen.getByText(/床已經鋪好囉/))
  expect(buttonTexts()).toEqual(["入住600", "取消"])
  await click("取消")

  expect(panel()).toHaveAccessibleName("客房")
  expect(topBar()).toBe("旅館1,000")
  expect(api.bookInn).not.toHaveBeenCalled()
})

test("按金錢不夠的房間直接回絕，不送請求", async () => {
  const { api } = await openRooms({ character: poor })

  await click(/學徒閣樓/)

  expect(shown("alert").textContent).toBe("金錢不足哎呀，這間的錢\n好像還差一點呢。")
  expect(buttonTexts()).toEqual([""])
  await click("繼續")
  expect(panel()).toHaveAccessibleName("客房")
  expect(api.bookInn).not.toHaveBeenCalled()
})

// 訂房結果
const bookLoft = async () => {
  await click(/學徒閣樓/)
  await click(/^入住/)
}

test("入住成功：金錢、目前入住與標籤都換新", async () => {
  const api = createApi()
  // 伺服器的時鐘比畫面快 30 秒：剩餘不會超過 8 小時
  vi.mocked(api.bookInn).mockResolvedValue(
    booked("apprentice-loft", 400, new Date(at(8, 1).getTime() + 30_000)),
  )
  await openRooms({ api })

  await bookLoft()

  expect(api.bookInn).toHaveBeenCalledExactlyOnceWith("apprentice-loft")
  expect(speech()).toBe("入住成功房間收拾好了，\n好好睡一覺吧！")
  await click("繼續")
  expect(stayLine()).toBe("學徒閣樓經驗 ×1.10剩 08:00")
  expect(topBar()).toBe("旅館400")
  expect(rowNames()[0]).toContain("入住中")
})

test("錢在別處花掉了：瑪莎說金錢不足，金錢換成最新的", async () => {
  const api = inBunk()
  vi.mocked(api.bookInn).mockRejectedValue(new ApiError(400, ["NOT_ENOUGH_MONEY"]))
  vi.mocked(api.getMyCharacter).mockResolvedValue(makeCharacter({ level: 6, money: 500 }))
  await openRooms({ api })

  await bookLoft()

  expect(shown("alert").textContent).toBe("金錢不足哎呀，這間的錢\n好像還差一點呢。")
  expect(topBar()).toBe("旅館500")
  await click("繼續")
  expect(stayLine()).toContain("鬥士通鋪")
})

test("連線失敗：沒有彈窗，關掉後客房照舊", async () => {
  const api = inBunk()
  vi.mocked(api.bookInn).mockRejectedValue(new TypeError("Failed to fetch"))
  await openRooms({ api })
  const before = rowNames()

  await bookLoft()

  expect(shown("alert").textContent).toBe("沒有入住成功咦，登記簿沒寫上去……\n等會兒再來吧。")
  expect(screen.queryByRole("alertdialog")).toBeNull()
  await click("繼續")
  expect(rowNames()).toEqual(before)
  expect(stayLine()).toBe("鬥士通鋪物理傷害 ×1.05剩 01:42")
  expect(topBar()).toBe("旅館1,000")
  expect(api.getMyCharacter).not.toHaveBeenCalled()
})

test("等久了出墨點，回應之後才說結果", async () => {
  const api = createApi()
  let answer: (result: InnBookVo) => void = () => {}
  vi.mocked(api.bookInn).mockReturnValue(new Promise((resolve) => (answer = resolve)))
  await openRooms({ api })
  await bookLoft()

  await wait(440)
  expect(allShown("status", { name: "等待中" })).toEqual([])
  await wait(10)
  expect(shown("status", "等待中")).toBeInTheDocument()
  expect(buttonTexts()).toEqual(["入住600", "取消"])

  answer(booked("apprentice-loft", 400, at(8, 1)))
  await wait(0)
  expect(screen.queryByText("入住成功")).toBeNull()

  await wait(500)
  expect(screen.getByText("入住成功")).toBeInTheDocument()
  expect(allShown("status", { name: "等待中" })).toEqual([])
})
