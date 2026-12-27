import { within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { InventoryItem } from "../../game/inventory"
import { bonusOf, buyer, createShopApi, goods, ironSword, leatherCap, ore, potion } from "./testing"
import { goInside, renderShop, scrollerOf, selectTab, shown, tabNames } from "./shopScreenTesting"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const shopName = "轉角雜貨鋪"
const openGoods = async (items: readonly InventoryItem[]) => {
  await renderShop({ api: createShopApi({ getShopGoods: vi.fn().mockResolvedValue(items) }) })
  await goInside(1)
}
const rows = () => within(shown("region", shopName)).queryAllByRole("button")
const row = (name: string) => shown("button", new RegExp(`^${name}`))
const unmetTags = (element: HTMLElement) =>
  within(element)
    .queryAllByText("（未達到）")
    .map((note) => note.parentElement!.textContent)

// 規格 shop-screen「Tabs follow the stock」
test("GoodsPanel_TabsFollowTheStock", async () => {
  const boots = goods({ itemId: "boots", name: "皮靴", category: "Foot" })
  await openGoods([ore, boots, potion, leatherCap, ironSword])

  expect(tabNames()).toEqual(["武器", "頭部", "腳部", "道具", "材料"])
  expect(shown("tab", "武器")).toHaveAttribute("aria-selected", "true")
  expect(rows().map((button) => button.textContent)).toEqual([expect.stringContaining("鐵劍")])
})

// 規格「Changing the tab goes back to the top」
test("GoodsPanel_ChangingTheTabGoesBackToTheTop", async () => {
  await openGoods([ironSword, leatherCap])
  scrollerOf(shopName).scrollTop = 300

  await selectTab("頭部")
  expect(row("皮帽")).toBeInTheDocument()
  await selectTab("武器")

  expect(scrollerOf(shopName).scrollTop).toBe(0)
})

// 規格「Holes on the picture」
test("GoodsPanel_DrawsHolesOnThePicture", async () => {
  const blade = { ...ironSword, bonus: bonusOf({ attack: 2000 }), holes: 1 }
  await openGoods([blade])

  expect(row("鐵劍")).toHaveTextContent("物理攻擊+2,000")
  expect(row("鐵劍")).not.toHaveTextContent("孔")
  expect(within(row("鐵劍")).getAllByTestId("hole")).toHaveLength(1)
})

test("GoodsPanel_ShowsArmorPenetration", async () => {
  await openGoods([{ ...ironSword, bonus: bonusOf({ armorPenetration: 12 }) }])

  expect(row("鐵劍")).toHaveTextContent("穿甲+12")
})

// 規格「A consumable's effect」
test("GoodsPanel_ShowsAConsumablesEffect", async () => {
  const voucher = goods({
    itemId: "bag-expansion-ticket",
    name: "背包擴充券",
    category: "Consumable",
    consumable: "BagExpansion",
    amount: 5,
    price: 10_000,
  })
  await openGoods([voucher, ore])

  expect(row("背包擴充券")).toHaveTextContent("背包任一分類+5 格")
  await selectTab("材料")
  expect(row("鐵礦")).toHaveTextContent(/^鐵礦40 金錢$/)
})

// 規格「Short of money and of a requirement」：錢 52,300、力量 48、敏捷 30
test("GoodsPanel_MarksAShortPriceAndAnUnmetRequirement", async () => {
  const blade = goods({
    itemId: "blade",
    name: "末日之劍",
    bonus: bonusOf({ attack: 2800 }),
    requires: { strength: 470, intelligence: 0, agility: 10, spirit: 0 },
    price: 54_760,
  })
  expect(buyer.money).toBe(52_300)
  await openGoods([ironSword, blade])

  expect(within(row("末日之劍")).getByTestId("row-price")).toHaveAttribute("data-short")
  expect(row("末日之劍")).toHaveTextContent("需要力量470（未達到）敏捷10")
  expect(unmetTags(row("末日之劍"))).toEqual(["力量470（未達到）"])
  expect(row("末日之劍").querySelector("[data-unmet]")).not.toBeNull()
  expect(row("末日之劍")).toBeEnabled()

  expect(within(row("鐵劍")).getByTestId("row-price")).not.toHaveAttribute("data-short")
  expect(row("鐵劍").querySelector("[data-unmet]")).toBeNull()
})

test("GoodsPanel_NothingForSaleShowsOnlyTheTitle", async () => {
  await openGoods([])

  expect(shown("region", shopName)).toHaveTextContent(shopName)
  expect(tabNames()).toEqual([])
  expect(rows()).toEqual([])
})
