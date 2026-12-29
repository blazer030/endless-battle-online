import { categoryLabel, firstKnownReason, type InventoryItem } from "./inventory"
import type { SourceVisitor } from "./itemSources"
import { shopOf } from "./shop"

// 商店的位置與七位店長說的話（規格 shop-screen）

export type ShopPlace = "street" | "inside"

// 從別的畫面的取得方式來的（visitor），只能回那裡
export const shopBackLabel = (place: ShopPlace, visitor: SourceVisitor | null) => {
  if (visitor !== null) return visitor
  return place === "street" ? "市集" : "商店街"
}

// 名牌只寫名字，不寫「・」前面的稱號
export const keeperName = (level: number) => shopOf(level).keeper.split("・").at(-1) ?? ""

type KeeperLines = {
  readonly confirm: string
  readonly notEnoughMoney: string
  readonly bought: string
  readonly bagFull: string
  readonly failed: string
}

// 依店的等級
const keeperLines: readonly KeeperLines[] = [
  {
    confirm: "要帶這個嗎？\n我幫你包起來～",
    notEnoughMoney: "啊……金幣好像\n還差一點點耶。",
    bought: "謝謝惠顧！\n還有想要的嗎？",
    bagFull: "哎呀，背包塞不下了。\n先整理一下再來吧！",
    failed: "咦，帳本卡住了……\n等一下再試試看好嗎？",
  },
  {
    confirm: "眼光不差。\n就這個了？",
    notEnoughMoney: "錢不夠。\n攢夠了再來。",
    bought: "拿去。\n好好用，別讓它生鏽。",
    bagFull: "你那背包都滿了，\n塞哪去？",
    failed: "哼，爐子鬧脾氣。\n等會兒再來。",
  },
  {
    confirm: "它似乎也很喜歡你。\n要帶走嗎？",
    notEnoughMoney: "還差一些呢。\n它會在這裡等你。",
    bought: "願它一路陪著你。",
    bagFull: "背包已經滿了，\n先為它騰個位置吧。",
    failed: "月光被雲遮住了……\n請稍後再試。",
  },
  {
    confirm: "這個不錯，實用。\n來一份？",
    notEnoughMoney: "錢不夠啊。\n別勉強，下次再說。",
    bought: "收好了。\n路上用得著。",
    bagFull: "背包滿了就別硬塞，\n先清一清。",
    failed: "補給單沒送出去。\n等等再來一次。",
  },
  {
    confirm: "嘿嘿，真的要買？\n後果自負唷～",
    notEnoughMoney: "嘿嘿，錢包空空的呢。\n賺夠了再來唷～",
    bought: "成交～\n小心別弄炸了唷。",
    bagFull: "背包滿滿的，\n再塞可是會爆炸的唷～",
    failed: "哎呀，魔法陣斷線了。\n再試一次唷～",
  },
  {
    confirm: "這件相當適合您。\n需要為您包起來嗎？",
    notEnoughMoney: "很抱歉，\n本商會不賒帳的。",
    bought: "感謝您的惠顧。",
    bagFull: "您的背包似乎滿了，\n請先整理一下。",
    failed: "帳目沒有送達，\n請您稍後再試。",
  },
  {
    confirm: "……要這個？",
    notEnoughMoney: "……還不夠。",
    bought: "……好好使用它。",
    bagFull: "……你帶不走。\n先放下一些。",
    failed: "……門沒開。\n等一下。",
  },
]

const linesOf = (level: number) => keeperLines[level - 1] ?? keeperLines[0]

export type ShopTalk = {
  readonly line: string
  readonly result?: { readonly kind: "success" | "failure"; readonly text: string }
}

const failure = (text: string, line: string): ShopTalk => ({
  line,
  result: { kind: "failure", text },
})

export const greetingTalk = (level: number): ShopTalk => ({ line: shopOf(level).greeting })

const notEnoughMoneyTalk = (level: number) => failure("金錢不足", linesOf(level).notEnoughMoney)

// affordable：買得起一個
export const confirmationTalk = (level: number, affordable: boolean): ShopTalk =>
  affordable ? { line: linesOf(level).confirm } : notEnoughMoneyTalk(level)

export const successTalk = (
  level: number,
  item: Pick<InventoryItem, "name">,
  quantity: number,
): ShopTalk => ({
  line: linesOf(level).bought,
  result: { kind: "success", text: `買到 ${item.name}${quantity > 1 ? ` ×${quantity}` : ""}` },
})

// reasons 為 null 表示沒連到伺服器
export const purchaseFailureTalk = (
  level: number,
  item: Pick<InventoryItem, "category">,
  reasons: readonly string[] | null,
): ShopTalk => {
  switch (firstKnownReason(reasons)) {
    case "NOT_ENOUGH_MONEY":
      return notEnoughMoneyTalk(level)
    case "BAG_FULL":
      return failure(`${categoryLabel(item.category)}的格子滿了`, linesOf(level).bagFull)
    default:
      return failure("沒有買成", linesOf(level).failed)
  }
}

export const goodsFailureTalk = (level: number) => failure("讀取失敗", linesOf(level).failed)
