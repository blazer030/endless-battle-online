import { fireEvent, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { HonourExchange, HonourShopVo } from "../../game/honour"
import { ActionWaitDelaySeconds } from "../../motion/timings"
import { makeCharacter, makeInventory, makeItem } from "../../test/fixtures"
import { allShown, click, pressBackground, scrollerOf, shown, wait } from "../../test/talkScreen"
import { demoApi, renderHonour, spoken } from "./honourScreenTesting"
import { itemExchange, medals, mercenaryExchange, shopWith } from "./testing"

const zero = makeItem().refineBonus
const [continent, , , royalCity, silver] = medals.map(({ itemId }) => itemId)

const mace = itemExchange("9", "巨石槌", "Weapon", [[continent, 2]])
const royalBlade = itemExchange("k", "王城之劍", "Weapon", [[royalCity, 1]])
const potion = itemExchange("133", "90000HP回復劑", "Consumable", [[silver, 1]], {
  quantity: 10,
  item: { consumable: "Supply", supplyHealthPoints: 90_000, bound: false },
})
const mercenary = mercenaryExchange("1", "C級傭兵", [[continent, 13]])
const exchanges = [mace, royalBlade, potion, mercenary]

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

type Setup = Partial<HonourShopVo> & { api?: ReturnType<typeof demoApi> }

const openList = async ({ api, ...shop }: Setup = {}) => {
  const rendered = await renderHonour({ api: api ?? demoApi({ exchanges, ...shop }) })
  await pressBackground()
  return rendered
}
const openConfirmation = async (tab: string, row: RegExp, setup?: Setup) => {
  const rendered = await openList(setup)
  fireEvent.click(shown("tab", tab))
  await wait()
  scrollerOf("勳章所").scrollTop = 120
  await click(row)
  return rendered
}
const card = () => screen.getByTestId("talk-card")
const options = () =>
  allShown("button")
    .map((button) => button.textContent)
    .filter((label) => label !== "")
const costLines = () =>
  within(card())
    .getAllByTestId("card-cost")
    .map((line) => [line.textContent, line.hasAttribute("data-short")])
const expectListUntouched = (tab: string) => {
  expect(allShown("status")).toEqual([])
  expect(allShown("alert")).toEqual([])
  expect(shown("tab", tab)).toHaveAttribute("aria-selected", "true")
  expect(scrollerOf("勳章所").scrollTop).toBe(120)
}

// 換完之後的清單：這項的勳章變成 owned
const afterwards = (exchange: HonourExchange, owned: number, hired: string | null = null) =>
  shopWith({
    exchanges: exchanges.map((entry) =>
      entry.id === exchange.id
        ? {
            ...entry,
            cost: entry.cost.map((cost) => ({ ...cost, owned })),
            affordable: entry.cost.every(({ quantity }) => owned >= quantity),
          }
        : entry,
    ),
    medals: medals.map((medal) =>
      medal.itemId === exchange.cost[0].itemId ? { ...medal, owned } : medal,
    ),
    hiredMercenaryName: hired,
  })

// 規格 honour-screen「Confirming an affordable item」
test("Confirmation_OfAnAffordableItem_AsksWithoutSending", async () => {
  const { api } = await openConfirmation("武器", /^巨石槌/)

  expect(spoken()).toBe("要換這個嗎？\n我馬上幫您準備。")
  expect(options()).toEqual(["兌換", "取消"])
  expect(within(card()).getByText("武器・綁定")).toBeInTheDocument()
  expect(costLines()).toEqual([["大陸勳章14 / 2", false]])
  expect(api.exchangeHonour).not.toHaveBeenCalled()

  await pressBackground()
  expect(options()).toEqual(["兌換", "取消"])
})

// 規格「Not enough medals」
test("Confirmation_ShortOfMedals_WarnsAndReturnsOnPress", async () => {
  await openConfirmation("武器", /^王城之劍/)

  expect(spoken()).toBe("勳章不夠好像還差一點呢……\n收集到再來找我喔。")
  expect(costLines()).toEqual([["王城勳章0 / 1", true]])
  expect(options()).toEqual([])

  await pressBackground()
  expectListUntouched("武器")
})

// 規格「Already hired comes first」
test("Confirmation_OfAMercenaryWhileOneIsHired_NamesTheContract", async () => {
  await openConfirmation("傭兵", /^C級傭兵/, {
    exchanges: [{ ...mercenary, affordable: false }],
    hiredMercenaryName: "老陳",
  })

  expect(spoken()).toBe("已經有傭兵了老陳的契約還在喔，\n一次只能一位。")
  expect(options()).toEqual([])
  expect(card()).toHaveTextContent("戰鬥900 場")
  expect(card()).toHaveTextContent("戰敗-2 場")
})

// 規格「Compared with the equipped item」
test("Confirmation_OfEquipment_ComparesWithTheWornItem", async () => {
  const helmet = itemExchange("h", "輕靈頭盔", "Head", [[continent, 1]], {
    item: {
      bonus: { ...zero, defense: 240 },
      requirements: [{ stat: "agility", minimum: 950, met: false }],
      holes: 2,
      refineMax: 5,
    },
  })
  const api = demoApi({ exchanges: [helmet] })
  const worn = makeItem({ category: "Head", bonus: { ...zero, defense: 21, intelligence: 5 } })
  vi.mocked(api.getInventory).mockResolvedValue(
    makeInventory([], { equipment: [{ slot: "Head", quantity: 1, item: worn, active: true }] }),
  )
  await openConfirmation("頭部", /^輕靈頭盔/, { api })

  expect(
    within(card())
      .getAllByRole("listitem")
      .map((line) => [...line.children].map((column) => column.textContent)),
  ).toEqual([
    ["物理護甲", "+240", "▲219"],
    ["智力", "0", "▼5"],
  ])
  expect(within(card()).getByText("需要敏捷").parentElement).toHaveAttribute("data-unmet")
  expect(card()).toHaveTextContent("孔2精鍊上限+5")
})

test("Confirmation_OfAConsumable_ShowsItsEffect", async () => {
  await openConfirmation("道具", /^90000HP回復劑/)

  expect(within(card()).getByText("90000HP回復劑 ×10")).toBeInTheDocument()
  expect(within(card()).getByText("+90,000")).toBeInTheDocument()
})

// 規格「Cancel」
test("Confirmation_Cancelled_LeavesTheListAsItWas", async () => {
  const { api } = await openConfirmation("道具", /^90000HP回復劑/)
  expect(allShown("button", { name: "公會前" })).toEqual([])

  await click("取消")

  expectListUntouched("道具")
  expect(shown("button", "公會前")).toBeEnabled()
  expect(api.exchangeHonour).not.toHaveBeenCalled()
})

// 規格「Exchanging equipment」
test("Exchange_OfEquipment_EndsAfterTheResult", async () => {
  const { api, onCharacterChange } = await openConfirmation("武器", /^巨石槌/)
  const latest = makeCharacter({ money: 777 })
  vi.mocked(api.getMyCharacter).mockResolvedValue(latest)
  vi.mocked(api.exchangeHonour).mockResolvedValue(afterwards(mace, 12))

  await click("兌換")

  expect(api.exchangeHonour).toHaveBeenCalledExactlyOnceWith("9")
  expect(spoken()).toBe("換到 巨石槌換好了！\n已經幫您放進背包囉。")
  expect(options()).toEqual([])
  expect(screen.queryByTestId("talk-card")).toBeNull()
  // 只重讀角色與背包，清單用回傳的
  expect(onCharacterChange).toHaveBeenCalledExactlyOnceWith(latest)
  expect(api.getInventory).toHaveBeenCalledTimes(2)
  expect(api.getHonourShop).toHaveBeenCalledTimes(1)

  await pressBackground()
  expectListUntouched("武器")
  expect(shown("button", /^大陸 /)).toHaveTextContent("大陸 12")
})

// 規格「Exchanging a consumable three times」
test("Exchange_OfAConsumableThreeTimes_CountsTheTotal", async () => {
  const { api } = await openConfirmation("道具", /^90000HP回復劑/)
  vi.mocked(api.exchangeHonour)
    .mockResolvedValueOnce(afterwards(potion, 4))
    .mockResolvedValueOnce(afterwards(potion, 3))
    .mockResolvedValueOnce(afterwards(potion, 2))

  await click("兌換")
  expect(spoken()).toBe("換到 90000HP回復劑 ×10換好了！\n已經幫您放進背包囉。")
  expect(options()).toEqual(["再換一次", "好了"])
  expect(within(card()).getByText("換到 ×10")).toBeInTheDocument()
  await click("再換一次")
  await click("再換一次")

  expect(spoken()).toBe("換到 90000HP回復劑 ×10又換好一份囉！\n這次總共換了 3 份。")
  expect(within(card()).getByText("換到 ×30")).toBeInTheDocument()
  expect(costLines()).toEqual([["白銀勳章2 / 1", false]])

  // 回清單後重新算
  await click("好了")
  expectListUntouched("道具")
  vi.mocked(api.exchangeHonour).mockResolvedValue(afterwards(potion, 1))
  await click(/^90000HP回復劑/)
  await click("兌換")
  expect(within(card()).getByText("換到 ×10")).toBeInTheDocument()
})

// 規格「No medals left for another」
test("Exchange_OfTheLastMedal_DisablesAnother", async () => {
  const { api } = await openConfirmation("道具", /^90000HP回復劑/)
  vi.mocked(api.exchangeHonour).mockResolvedValue(afterwards(potion, 0))

  await click("兌換")

  expect(costLines()).toEqual([["白銀勳章0 / 1", true]])
  expect(shown("button", "再換一次")).toBeDisabled()
  expect(shown("button", "好了")).toBeEnabled()
})

// 規格「Signing a mercenary」
test("Exchange_OfAMercenary_AsksWhetherToDeploy", async () => {
  const { api, onDeploy } = await openConfirmation("傭兵", /^C級傭兵/)
  vi.mocked(api.exchangeHonour).mockResolvedValue(afterwards(mercenary, 1, "C級傭兵"))

  await click("兌換")

  expect(spoken()).toBe("簽下C級傭兵契約簽好囉！\n要現在就派去冒險嗎？")
  expect(options()).toEqual(["去派遣", "繼續兌換"])
  await click("去派遣")
  expect(onDeploy).toHaveBeenCalledTimes(1)
  await click("繼續兌換")
  expectListUntouched("傭兵")
})

// 規格「Category full returns to the list」
test("Exchange_RefusedBecauseTheBagIsFull_ReturnsToTheList", async () => {
  const { api } = await openConfirmation("武器", /^巨石槌/)
  vi.mocked(api.exchangeHonour).mockRejectedValue(new ApiError(400, ["BAG_FULL"]))

  await click("兌換")

  expect(spoken("alert")).toBe("武器的格子滿了哎呀，背包放不下了……\n先整理一下再來吧。")
  expect(options()).toEqual([])
  expect(api.getHonourShop).toHaveBeenCalledTimes(2)

  await click("繼續")
  expectListUntouched("武器")
})

// 規格「Medals spent elsewhere」
test("Exchange_WhenTheMedalsWereSpentElsewhere_ReloadsTheList", async () => {
  const { api } = await openConfirmation("武器", /^巨石槌/)
  vi.mocked(api.exchangeHonour).mockRejectedValue(new ApiError(400, ["MEDALS_MISSING"]))
  vi.mocked(api.getHonourShop).mockResolvedValue(afterwards(mace, 1))

  await click("兌換")

  expect(spoken()).toBe("勳章不夠好像還差一點呢……\n收集到再來找我喔。")
  await pressBackground()
  expect(shown("button", /^巨石槌.*2 大陸勳章（不足）/)).toBeInTheDocument()
})

test("Exchange_RefusedBecauseOfAContractSignedElsewhere_NamesIt", async () => {
  const { api } = await openConfirmation("傭兵", /^C級傭兵/)
  vi.mocked(api.exchangeHonour).mockRejectedValue(new ApiError(400, ["MERCENARY_HIRED"]))
  vi.mocked(api.getHonourShop).mockResolvedValue(afterwards(mercenary, 14, "老陳"))

  await click("兌換")

  expect(spoken()).toBe("已經有傭兵了老陳的契約還在喔，\n一次只能一位。")
  expect(api.getHonourShop).toHaveBeenCalledTimes(2)
})

// 規格「Connection failure」
test("Exchange_ThatDidNotReachTheServer_IsSpokenWithoutAPopup", async () => {
  const { api } = await openConfirmation("武器", /^巨石槌/)
  vi.mocked(api.exchangeHonour).mockRejectedValue(new Error("offline"))

  await click("兌換")

  expect(spoken("alert")).toBe("沒有換成咦，剛剛沒送出去……\n再試一次吧？")
  expect(screen.queryByRole("alertdialog")).toBeNull()
})

// 規格「Slow exchange shows the waiting ink dots」；前一次的結果留著
test("Exchange_TakingLong_ShowsTheInkDotsAndKeepsThePreviousResult", async () => {
  const { api } = await openConfirmation("道具", /^90000HP回復劑/)
  vi.mocked(api.exchangeHonour).mockResolvedValueOnce(afterwards(potion, 4))
  await click("兌換")
  let answer: (shop: HonourShopVo) => void = () => {}
  vi.mocked(api.exchangeHonour).mockReturnValueOnce(
    new Promise((resolve) => {
      answer = resolve
    }),
  )

  await click("再換一次")
  expect(screen.queryByRole("status", { name: "等待中" })).toBeNull()
  await wait(ActionWaitDelaySeconds * 1000)

  expect(screen.getByRole("status", { name: "等待中" })).toBeInTheDocument()
  expect(within(card()).getByText("換到 ×10")).toBeInTheDocument()
  answer(afterwards(potion, 3))
  await wait(2000)
  expect(screen.queryByRole("status", { name: "等待中" })).toBeNull()
  expect(within(card()).getByText("換到 ×20")).toBeInTheDocument()
})

// 登入過期的通知比卸載早一步：畫面還在時收到 401 也不重讀
test("Exchange_RefusedAsExpired_DoesNotReloadTheList", async () => {
  const { api } = await openConfirmation("武器", /^巨石槌/)
  vi.mocked(api.exchangeHonour).mockRejectedValue(new ApiError(401))

  await click("兌換")

  expect(api.getHonourShop).toHaveBeenCalledTimes(1)
})

test.each([
  ["a refusal", () => Promise.reject(new ApiError(400, ["BAG_FULL"]))],
  ["a hired contract", () => Promise.reject(new ApiError(400, ["MERCENARY_HIRED"]))],
  ["a success", () => Promise.resolve(afterwards(mace, 12))],
])("Exchange_AnsweredWith %s AfterLeaving_SendsNothingMore", async (_answer, answer) => {
  const { api, unmount } = await openConfirmation("武器", /^巨石槌/)
  let release = () => {}
  vi.mocked(api.exchangeHonour).mockReturnValue(
    new Promise<void>((resolve) => {
      release = resolve
    }).then(answer),
  )
  await click("兌換")

  unmount()
  release()
  await wait(2000)

  expect(api.getHonourShop).toHaveBeenCalledTimes(1)
  expect(api.getInventory).toHaveBeenCalledTimes(1)
  expect(api.getMyCharacter).not.toHaveBeenCalled()
})
