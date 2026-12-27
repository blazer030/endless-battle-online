import { expect, test } from "vitest"
import {
  confirmationTalk,
  goodsFailureTalk,
  keeperName,
  purchaseFailureTalk,
  shopBackLabel,
  successTalk,
} from "./shopTalk"

const levels = [1, 2, 3, 4, 5, 6, 7]
const potion = { name: "300HP回復劑", category: "Consumable" } as const
const blade = { name: "短劍", category: "Weapon" } as const

// 規格 shop-screen「Purchase confirmation」的台詞表
test("七位店長的確認與錢不夠台詞", () => {
  expect(levels.map((level) => confirmationTalk(level, true))).toEqual(
    [
      "要帶這個嗎？\n我幫你包起來～",
      "眼光不差。\n就這個了？",
      "它似乎也很喜歡你。\n要帶走嗎？",
      "這個不錯，實用。\n來一份？",
      "嘿嘿，真的要買？\n後果自負唷～",
      "這件相當適合您。\n需要為您包起來嗎？",
      "……要這個？",
    ].map((line) => ({ line })),
  )
  expect(levels.map((level) => confirmationTalk(level, false))).toEqual(
    [
      "啊……金幣好像\n還差一點點耶。",
      "錢不夠。\n攢夠了再來。",
      "還差一些呢。\n它會在這裡等你。",
      "錢不夠啊。\n別勉強，下次再說。",
      "嘿嘿，錢包空空的呢。\n賺夠了再來唷～",
      "很抱歉，\n本商會不賒帳的。",
      "……還不夠。",
    ].map((line) => ({ line, result: { kind: "failure", text: "金錢不足" } })),
  )
})

// 規格「Purchase results」的台詞表
test("七位店長的買到、格子滿與沒買成台詞", () => {
  expect(levels.map((level) => successTalk(level, blade, 1).line)).toEqual([
    "謝謝惠顧！\n還有想要的嗎？",
    "拿去。\n好好用，別讓它生鏽。",
    "願它一路陪著你。",
    "收好了。\n路上用得著。",
    "成交～\n小心別弄炸了唷。",
    "感謝您的惠顧。",
    "……好好使用它。",
  ])
  expect(levels.map((level) => purchaseFailureTalk(level, blade, ["BAG_FULL"]).line)).toEqual([
    "哎呀，背包塞不下了。\n先整理一下再來吧！",
    "你那背包都滿了，\n塞哪去？",
    "背包已經滿了，\n先為它騰個位置吧。",
    "背包滿了就別硬塞，\n先清一清。",
    "背包滿滿的，\n再塞可是會爆炸的唷～",
    "您的背包似乎滿了，\n請先整理一下。",
    "……你帶不走。\n先放下一些。",
  ])
  expect(levels.map((level) => purchaseFailureTalk(level, blade, null).line)).toEqual([
    "咦，帳本卡住了……\n等一下再試試看好嗎？",
    "哼，爐子鬧脾氣。\n等會兒再來。",
    "月光被雲遮住了……\n請稍後再試。",
    "補給單沒送出去。\n等等再來一次。",
    "哎呀，魔法陣斷線了。\n再試一次唷～",
    "帳目沒有送達，\n請您稍後再試。",
    "……門沒開。\n等一下。",
  ])
})

test("結果行說買到什麼，多個才寫數量", () => {
  expect(successTalk(1, blade, 1).result).toEqual({ kind: "success", text: "買到 短劍" })
  expect(successTalk(1, potion, 5).result).toEqual({
    kind: "success",
    text: "買到 300HP回復劑 ×5",
  })
})

test("沒買成的結果行照原因", () => {
  const textOf = (reasons: readonly string[] | null) =>
    purchaseFailureTalk(2, blade, reasons).result?.text

  expect(textOf(["NOT_ENOUGH_MONEY"])).toBe("金錢不足")
  expect(purchaseFailureTalk(2, blade, ["NOT_ENOUGH_MONEY"]).line).toBe("錢不夠。\n攢夠了再來。")
  expect(textOf(["BAG_FULL"])).toBe("武器的格子滿了")
  expect(textOf(["SOMETHING_ELSE"])).toBe("沒有買成")
  expect(textOf(null)).toBe("沒有買成")
})

test("商品讀不到時說讀取失敗，用沒買成那一句", () => {
  expect(goodsFailureTalk(1)).toEqual({
    line: "咦，帳本卡住了……\n等一下再試試看好嗎？",
    result: { kind: "failure", text: "讀取失敗" },
  })
})

test("返回寫要去的地方", () => {
  expect(shopBackLabel("street", false)).toBe("市集")
  expect(shopBackLabel("inside", false)).toBe("商店街")
  expect(shopBackLabel("inside", true)).toBe("鐵舖")
})

test("名牌只寫名字", () => {
  expect(keeperName(2)).toBe("巴爾克")
})
