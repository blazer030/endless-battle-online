import { describe, expect, test } from "vitest"
import { bookLine, closedBook, nextBook, type BookState } from "./book"

const lines = { greeting: "歡迎光臨", openLine: "請慢慢挑～", closeLine: "謝謝光臨" }
const at = (phase: "closed" | "opening" | "open" | "closing", page = 0): BookState => ({
  phase,
  page,
})

describe("nextBook", () => {
  test("開書：closed → opening → open", () => {
    const opening = nextBook(closedBook, { type: "open" }, true)
    expect(opening).toEqual(at("opening"))
    expect(nextBook(opening, { type: "finished" }, true)).toEqual(at("open"))
  })

  test("闔書：open → closing → closed，頁碼回到第一頁", () => {
    const closing = nextBook(at("open", 2), { type: "close" }, true)
    expect(closing).toEqual(at("closing", 2))
    expect(nextBook(closing, { type: "finished" }, true)).toEqual(at("closed", 0))
  })

  test("翻頁：open → turning → open，結束時換到新頁", () => {
    const turning = nextBook(at("open", 0), { type: "turn", page: 3 }, true)
    expect(turning).toEqual({ phase: "turning", page: 0, target: 3 })
    expect(nextBook(turning, { type: "finished" }, true)).toEqual(at("open", 3))
  })

  test("翻到同一頁不動", () => {
    expect(nextBook(at("open", 1), { type: "turn", page: 1 }, true)).toEqual(at("open", 1))
  })

  test.each([
    ["opening", at("opening")],
    ["closing", at("closing", 1)],
    ["turning", { phase: "turning", page: 0, target: 2 } as BookState],
  ])("%s 中忽略開、闔、換頁", (_name, state) => {
    expect(nextBook(state, { type: "open" }, true)).toBe(state)
    expect(nextBook(state, { type: "close" }, true)).toBe(state)
    expect(nextBook(state, { type: "turn", page: 4 }, true)).toBe(state)
  })

  test("闔著不能翻頁、翻開時再開書不動", () => {
    expect(nextBook(closedBook, { type: "turn", page: 2 }, true)).toBe(closedBook)
    const open = at("open")
    expect(nextBook(open, { type: "open" }, true)).toBe(open)
  })

  test("沒有動畫（PixiJS 起不來）時直接到結果", () => {
    expect(nextBook(closedBook, { type: "open" }, false)).toEqual(at("open"))
    expect(nextBook(at("open", 2), { type: "close" }, false)).toEqual(at("closed", 0))
    expect(nextBook(at("open", 0), { type: "turn", page: 2 }, false)).toEqual(at("open", 2))
  })
})

describe("bookLine", () => {
  test("闔著說招呼語、開書說開書句、翻開時不說話、闔書說闔書句", () => {
    expect(bookLine(at("closed"), lines)).toBe("歡迎光臨")
    expect(bookLine(at("opening"), lines)).toBe("請慢慢挑～")
    expect(bookLine(at("open"), lines)).toBeNull()
    expect(bookLine({ phase: "turning", page: 0, target: 1 }, lines)).toBeNull()
    expect(bookLine(at("closing"), lines)).toBe("謝謝光臨")
  })
})
