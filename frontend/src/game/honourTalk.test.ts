import { describe, expect, test } from "vitest"
import { itemExchange, mercenaryExchange, medals } from "../ui/honour/testing"
import { makeInventory, makeItem } from "../test/fixtures"
import type { HonourExchange } from "./honour"
import type { StatBonus } from "./inventory"
import {
  exchangeCard,
  exchangeRow,
  repeatSubtitle,
  confirmationTalk,
  exchangesOf,
  exchangesUsing,
  failureTalk,
  greetingTalk,
  honourTabs,
  loadFailureTalk,
  shownTab,
  successTalk,
  toggleMedal,
  type HonourTabId,
} from "./honourTalk"

const allMedals = medals.map(({ itemId }) => itemId)
const [continent, kingdom, rainforest, royalCity, silver] = allMedals

const names = (exchanges: readonly HonourExchange[]) =>
  exchanges.map(({ rewardName }) => rewardName)

const mace = itemExchange("9", "巨石槌", "Weapon", [[continent, 2]])
const key = itemExchange("29", "靜止鑰匙", "Key", [[kingdom, 1]])
const drillStone = itemExchange("142", "劣質打孔石", "Material", [[silver, 1]])
const potion = itemExchange("133", "90000HP回復劑", "Consumable", [[silver, 1]])
const mercenary = mercenaryExchange("1", "C級傭兵", [
  [continent, 13],
  [kingdom, 13],
])

// 規格 honour-screen「Tabs by reward」
test("exchangesOf_EachTab_HoldsItsKindOfReward", () => {
  const exchanges = [mercenary, mace, key, drillStone, potion]
  const listed = (tab: HonourTabId) => names(exchangesOf(exchanges, tab))

  expect(listed("Weapon")).toEqual(["巨石槌"])
  expect(listed("Item")).toEqual(["靜止鑰匙", "劣質打孔石", "90000HP回復劑"])
  expect(listed("Mercenary")).toEqual(["C級傭兵"])
  expect(listed("Head")).toEqual([])
})

// 規格「Sorted by medals needed」
test("exchangesOf_ATab_SortsByTheTotalOfMedalsThenByContentOrder", () => {
  const exchanges = [
    itemExchange("c", "要兩種十三枚", "Weapon", [
      [continent, 13],
      [kingdom, 13],
    ]),
    itemExchange("a", "要七枚", "Weapon", [[continent, 7]]),
    itemExchange("b", "要一枚", "Weapon", [[silver, 1]]),
    itemExchange("d", "也要七枚", "Weapon", [
      [continent, 3],
      [kingdom, 4],
    ]),
  ]

  expect(names(exchangesOf(exchanges, "Weapon"))).toEqual([
    "要一枚",
    "要七枚",
    "也要七枚",
    "要兩種十三枚",
  ])
})

// 規格「Any of several」
test("exchangesUsing_SeveralMedals_KeepsWhatCostsAnyOfThem", () => {
  const exchanges = [
    itemExchange("a", "只要王國", "Weapon", [[kingdom, 1]]),
    itemExchange("b", "兩種都要", "Weapon", [
      [continent, 1],
      [kingdom, 1],
    ]),
    itemExchange("c", "只要雨林", "Weapon", [[rainforest, 1]]),
  ]

  expect(names(exchangesUsing(exchanges, [continent, kingdom]))).toEqual(["只要王國", "兩種都要"])
  expect(names(exchangesUsing(exchanges, []))).toEqual(["只要王國", "兩種都要", "只要雨林"])
})

// 規格「One medal」：沒有東西的分頁停用
test("honourTabs_WithoutAnExchange_AreEmpty", () => {
  const tabs = honourTabs([key, mercenary])

  expect(tabs.map(({ label }) => label)).toEqual([
    "武器",
    "頭部",
    "身體",
    "手部",
    "腳部",
    "道具",
    "傭兵",
  ])
  expect(tabs.filter(({ empty }) => !empty).map(({ label }) => label)).toEqual(["道具", "傭兵"])
})

// 規格「The current tab becomes empty」與面板打開時的分頁
test("shownTab_WhenTheChosenOneHasNothing_IsTheFirstWithAnExchange", () => {
  expect(shownTab([key, mercenary], "Mercenary")).toBe("Mercenary")
  expect(shownTab([key, drillStone], "Mercenary")).toBe("Item")
  expect(shownTab([key, mercenary], null)).toBe("Item")
})

// 規格「All five is everything」
test("toggleMedal_SelectsAndUnselects_AndTheLastOneClears", () => {
  expect(toggleMedal([], silver, allMedals)).toEqual([silver])
  expect(toggleMedal([silver, kingdom], silver, allMedals)).toEqual([kingdom])
  expect(toggleMedal([continent, kingdom, rainforest, royalCity], silver, allMedals)).toEqual([])
})

describe("greetingTalk", () => {
  const welcome = "歡迎來到勳章所！\n今天想兌換些什麼呢？"

  test("greets, also before the medals are known", () => {
    expect(greetingTalk(null)).toEqual({ line: welcome, options: [] })
    expect(greetingTalk(medals)).toEqual({ line: welcome, options: [] })
  })

  test("tells a character without any medal to come back", () => {
    expect(greetingTalk(medals.map((medal) => ({ ...medal, owned: 0 }))).line).toBe(
      "啊，您還沒有勳章呢……\n有了再來找我喔！",
    )
  })
})

const short = {
  line: "好像還差一點呢……\n收集到再來找我喔。",
  result: { kind: "warning", text: "勳章不夠" },
  options: [],
}
const hired = {
  line: "老陳的契約還在喔，\n一次只能一位。",
  result: { kind: "warning", text: "已經有傭兵了" },
  options: [],
}
const affordableMercenary = { ...mercenary, affordable: true }

describe("confirmationTalk", () => {
  const options = [
    { action: "exchange", label: "兌換", kind: "primary" },
    { action: "close", label: "取消" },
  ]

  test("asks before an affordable item", () => {
    expect(confirmationTalk(mace, "老陳")).toEqual({
      line: "要換這個嗎？\n我馬上幫您準備。",
      options,
    })
  })

  test("asks before an affordable mercenary", () => {
    expect(confirmationTalk(affordableMercenary, null)).toEqual({
      line: "要簽下這位C級傭兵嗎？\n我馬上準備契約。",
      options,
    })
  })

  test("says the contract before the missing medals", () => {
    expect(mercenary.affordable).toBe(false)
    expect(confirmationTalk(mercenary, "老陳")).toEqual(hired)
    expect(confirmationTalk(mercenary, null)).toEqual(short)
    expect(confirmationTalk({ ...mace, affordable: false }, null)).toEqual(short)
  })
})

describe("successTalk", () => {
  const potions = { ...potion, quantity: 10 }
  const again = [
    { action: "exchange", label: "再換一次", kind: "primary", disabled: false },
    { action: "close", label: "好了" },
  ]

  test("ends after equipment", () => {
    expect(successTalk(mace, 1)).toEqual({
      line: "換好了！\n已經幫您放進背包囉。",
      result: { kind: "success", text: "換到 巨石槌" },
      options: [],
    })
  })

  test("offers another of an item", () => {
    expect(successTalk(potions, 1)).toEqual({
      line: "換好了！\n已經幫您放進背包囉。",
      result: { kind: "success", text: "換到 90000HP回復劑 ×10" },
      options: again,
    })
  })

  test("counts from the second time", () => {
    expect(successTalk(potions, 3)).toEqual({
      line: "又換好一份囉！\n這次總共換了 3 份。",
      result: { kind: "success", text: "換到 90000HP回復劑 ×10" },
      options: again,
    })
  })

  test("disables another when the medals ran out", () => {
    expect(successTalk({ ...potions, affordable: false }, 1).options[0]).toMatchObject({
      label: "再換一次",
      disabled: true,
    })
  })

  test("asks whether to deploy a signed mercenary", () => {
    expect(successTalk(affordableMercenary, 1)).toEqual({
      line: "契約簽好囉！\n要現在就派去冒險嗎？",
      result: { kind: "success", text: "簽下C級傭兵" },
      options: [
        { action: "deploy", label: "去派遣", kind: "primary" },
        { action: "close", label: "繼續兌換" },
      ],
    })
  })
})

describe("failureTalk", () => {
  const failed = {
    line: "咦，剛剛沒送出去……\n再試一次吧？",
    result: { kind: "failure", text: "沒有換成" },
    options: [],
  }

  test("speaks the first reason", () => {
    expect(failureTalk(mercenary, ["MERCENARY_HIRED", "MEDALS_MISSING"], "老陳")).toEqual(hired)
    expect(failureTalk(mercenary, ["MEDALS_MISSING", "MERCENARY_HIRED"], "老陳")).toEqual(short)
  })

  test("names the category that is full", () => {
    expect(failureTalk(mace, ["BAG_FULL"], null)).toEqual({
      line: "哎呀，背包放不下了……\n先整理一下再來吧。",
      result: { kind: "failure", text: "武器的格子滿了" },
      options: [],
    })
  })

  test("treats every other failure as not sent", () => {
    expect(failureTalk(mace, null, null)).toEqual(failed)
    expect(failureTalk(mace, [], null)).toEqual(failed)
    expect(failureTalk(mace, ["HONOUR_UNKNOWN", "BAG_FULL"], null)).toEqual(failed)
  })
})

test.each(["公會前", "鐵舖"])("loadFailureTalk_OffersToGoBackTo%s", (place) => {
  expect(loadFailureTalk(place)).toEqual({
    line: "咦，帳冊翻不到了……\n我再找找看喔。",
    result: { kind: "failure", text: "讀取失敗" },
    options: [
      { action: "retry", label: "再試一次", kind: "primary" },
      { action: "leave", label: `回${place}` },
    ],
  })
})

const zero = makeItem().refineBonus
const bonusOf = (values: Partial<StatBonus>): StatBonus => ({ ...zero, ...values })
const statTag = (name: string, value: string, negative = false) => ({
  kind: "stat",
  name,
  value,
  negative,
})

describe("exchangeRow", () => {
  // 規格「Negative armour」
  test("writes a negative stat with a minus sign", () => {
    const boots = itemExchange("n", "詛咒鞋", "Foot", [[continent, 1]], {
      item: { bonus: bonusOf({ defense: -250, agility: 30 }) },
    })

    expect(exchangeRow(boots).tags).toEqual([
      statTag("物理護甲", "-250", true),
      statTag("敏捷", "+30"),
    ])
  })

  // 規格「Short of medals」
  test("marks a medal the character lacks", () => {
    const exchange = itemExchange("s", "雨林頭盔", "Head", [
      [rainforest, 7],
      [continent, 7],
    ])

    expect(exchangeRow(exchange).cost).toEqual([
      { itemId: rainforest, name: "雨林勳章", quantity: 7, owned: 3, short: true },
      { itemId: continent, name: "大陸勳章", quantity: 7, owned: 14, short: false },
    ])
  })

  // 規格「Several of one reward」
  test("adds the quantity to the name and shows the effect of a consumable", () => {
    const potions = itemExchange("133", "90000HP回復劑", "Consumable", [[silver, 1]], {
      quantity: 10,
      item: { consumable: "Supply", supplyHealthPoints: 90_000 },
    })

    expect(exchangeRow(potions)).toMatchObject({
      title: "90000HP回復劑 ×10",
      tags: [statTag("HP", "+90,000")],
    })
  })

  test("lists the requirements of equipment", () => {
    const blade = itemExchange("11", "刺心者", "Weapon", [[continent, 9]], {
      item: { requirements: [{ stat: "strength", minimum: 1435, met: false }] },
    })

    expect(exchangeRow(blade).requirements).toEqual([{ label: "力量", value: "1435", met: false }])
  })

  test("shows what a mercenary brings", () => {
    expect(exchangeRow(mercenary)).toMatchObject({
      tags: [
        statTag("金錢", "70%"),
        statTag("寶物", "70%"),
        statTag("經驗", "100%"),
        statTag("戰鬥", "900 場"),
      ],
      requirements: [],
    })
  })

  test("has no tags for a key", () => {
    expect(exchangeRow({ ...key, item: { ...key.item!, bonus: zero } }).tags).toEqual([])
  })
})

describe("exchangeCard", () => {
  const helmet = itemExchange("h", "輕靈頭盔", "Head", [[rainforest, 7]], {
    item: { bonus: bonusOf({ defense: 240 }), holes: 2, refineMax: 5 },
  })

  // 規格「Compared with the equipped item」
  test("compares equipment with the worn item, also what only that one has", () => {
    const worn = makeItem({ category: "Head", bonus: bonusOf({ defense: 21, intelligence: 5 }) })
    const inventory = makeInventory([], {
      equipment: [{ slot: "Head", quantity: 1, item: worn, active: true }],
    })

    expect(exchangeCard(helmet, inventory)).toMatchObject({
      category: "頭部・綁定",
      stats: [
        { label: "物理護甲", value: 240, difference: 219 },
        { label: "智力", value: 0, difference: -5 },
      ],
      facts: [
        { label: "孔", value: "2" },
        { label: "精鍊上限", value: "+5" },
      ],
      effects: [],
    })
  })

  test("shows the effect of a consumable instead of stats", () => {
    const potions = itemExchange("133", "90000HP回復劑", "Consumable", [[silver, 1]], {
      item: { consumable: "Supply", supplyHealthPoints: 90_000, bound: false },
    })

    expect(exchangeCard(potions, makeInventory())).toMatchObject({
      category: "道具",
      stats: [],
      facts: [],
      effects: [statTag("HP", "+90,000")],
    })
  })

  test("shows the contract of a mercenary", () => {
    expect(exchangeCard(mercenary, makeInventory())).toMatchObject({
      category: "傭兵",
      stats: [],
      effects: [],
      facts: [
        { label: "戰鬥", value: "900 場" },
        { label: "金錢", value: "70%" },
        { label: "寶物", value: "70%" },
        { label: "經驗", value: "100%" },
        { label: "戰敗", value: "-2 場", tone: "bad" },
      ],
    })
  })
})

test("repeatSubtitle_IsTheQuantityTimesTheExchanges", () => {
  expect(repeatSubtitle({ ...potion, quantity: 10 }, 3)).toBe("換到 ×30")
  expect(repeatSubtitle(potion, 1)).toBe("換到 ×1")
})
