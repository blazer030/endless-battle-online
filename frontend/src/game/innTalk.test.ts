import { expect, test } from "vitest"
import type { InnRoom } from "./inn"
import {
  backLabelOf,
  bookingConfirmation,
  entranceLine,
  innOutcomes,
  stayLengthText,
} from "./innTalk"

const room = (id: string, name: string, overrides: Partial<InnRoom> = {}): InnRoom => ({
  id,
  name,
  kind: "Experience",
  multiplier: 1.1,
  seconds: 28_800,
  price: 600,
  ...overrides,
})
const loft = room("loft", "學徒閣樓")
const bunk = room("bunk", "鬥士通鋪", { kind: "Attack", multiplier: 1.05, seconds: 27_000 })

// 規格 inn-screen「Innkeeper talk and layers」
test.each([
  ["opened", false, "歡迎光臨暖爐亭！\n今天想做什麼？"],
  ["opened", true, "房間還幫你留著呢。\n今天想做什麼？"],
  ["returned", false, "還有什麼要幫忙的嗎？"],
  ["returned", true, "還有什麼要幫忙的嗎？"],
] as const)("入口的台詞：%s、有入住 %s", (arrival, hasStay, line) => {
  expect(entranceLine(arrival, hasStay)).toBe(line)
})

test("返回寫要回到哪裡", () => {
  expect(backLabelOf("entrance")).toBe("市集")
  expect(backLabelOf("rooms")).toBe("旅館")
  expect(backLabelOf("rest")).toBe("旅館")
})

// 規格 inn-screen「Booking confirmation」
test.each([
  ["沒有入住", undefined, "床已經鋪好囉，\n要住下來嗎？"],
  ["住在別間", loft, "要換過去嗎？\n學徒閣樓就先幫你退掉囉。"],
  ["住在同一間", bunk, "還想再住一會兒？\n那就重新算時間囉。"],
])("訂房確認：%s", (_, current, line) => {
  expect(bookingConfirmation(bunk, current)).toEqual({
    subject: { name: "鬥士通鋪", note: "物理傷害 ×1.05・7 小時 30 分" },
    line,
  })
})

// 規格 inn-screen「Booking results」「Automatic rest panel」「Inn load failure」
test.each([
  ["booked", "success", "入住成功", "房間收拾好了，\n好好睡一覺吧！"],
  ["notEnoughMoney", "failure", "金錢不足", "哎呀，這間的錢\n好像還差一點呢。"],
  ["bookFailed", "failure", "沒有入住成功", "咦，登記簿沒寫上去……\n等會兒再來吧。"],
  ["saved", "success", "設定好了", "好，我記下來了。\n累了就進來躺一下吧。"],
  ["saveFailed", "failure", "沒有存成功", "剛剛那個沒記下來，\n再試一次好嗎？"],
  ["loadFailed", "failure", "讀取失敗", "登記簿不知道放哪了，\n我再找找。"],
] as const)("結果 %s", (outcome, kind, text, line) => {
  expect(innOutcomes[outcome]).toEqual({ kind, text, line })
})

test("標題列的時長用第一間房的，沒有房間時不寫", () => {
  expect(stayLengthText([bunk, loft])).toBe("一次 7 小時 30 分")
  expect(stayLengthText([])).toBeUndefined()
})
