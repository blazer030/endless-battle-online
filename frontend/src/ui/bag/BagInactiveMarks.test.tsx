import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import type { InventoryVo } from "../../game/inventory"
import { StageContext } from "../stage/stageContext"
import { BagScreen } from "./BagScreen"
import { bagWith, bonusOf, createBagApi, fighter, makeBagItem } from "./testing"

// 規格 bag-screen「Inactive equipment is marked in the bag」
const wornBoots = makeBagItem({
  inventoryId: 21,
  name: "鐵靴",
  category: "Foot",
  bonus: bonusOf({ defense: 20 }),
  requires: { strength: 99, intelligence: 0, agility: 0, spirit: 0 },
})
const bagBoots = makeBagItem({
  inventoryId: 22,
  name: "皮靴",
  category: "Foot",
  bonus: bonusOf({ defense: 15 }),
})
const inactiveBoots = () =>
  bagWith([bagBoots], {
    equipment: [{ slot: "Foot", quantity: 1, item: wornBoots, active: false }],
  })

const renderBag = async (inventory: InventoryVo) => {
  const api = createBagApi({ getInventory: vi.fn().mockResolvedValue(inventory) })
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <BagScreen api={api} character={fighter} onCharacterChange={vi.fn()} onBack={vi.fn()} />
    </StageContext>,
  )
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

const details = () => screen.getByRole("region", { name: "道具詳情" })
const bonusRow = (label: string) =>
  within(within(details()).getByRole("group", { name: "能力" }))
    .getAllByTestId("bonus-row")
    .find((row) => row.firstChild?.textContent === label)

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  vi.useRealTimers()
})

// Scenario「Comparison against an inactive item」：身上那件失效，差值跟 0 比
test("InactiveWornItem_BagItemComparesAgainstNothing", async () => {
  await renderBag(inactiveBoots())

  fireEvent.click(screen.getByRole("tab", { name: "腳部" }))
  fireEvent.click(screen.getByRole("button", { name: "皮靴" }))

  expect(bonusRow("物理護甲")).toHaveTextContent(/▲15$/)
})

// Scenario「Details of an inactive weapon」的文字部分：章寫「失效」、主按鈕仍是「卸下」
test("InactiveWornItem_DetailsCarryTheStampAndKeepUnequip", async () => {
  await renderBag(inactiveBoots())

  fireEvent.click(screen.getByRole("button", { name: "腳部：鐵靴" }))

  expect(within(details()).getByText("失效")).toBeInTheDocument()
  expect(within(details()).getByRole("button", { name: "卸下" })).toBeInTheDocument()
})

const dollCell = (name: string) =>
  screen.getByRole("button", { name }).querySelector(".bag-cell") as HTMLElement

// Scenario「Inactive boots on the doll」
test("InactiveWornItem_DollSlotIsMarked", async () => {
  await renderBag(inactiveBoots())

  expect(dollCell("腳部：鐵靴").dataset.inactive).toBe("true")
})

// Scenario「A preview marks nothing on the doll」：卸下指環會讓靴子失效，但只打開指環不標
test("Preview_MarksNothingForOtherItems", async () => {
  const ring = makeBagItem({
    inventoryId: 31,
    name: "迅捷指環",
    category: "Accessory",
    bonus: bonusOf({ agility: 5 }),
  })
  const boots = makeBagItem({
    inventoryId: 32,
    name: "旅人長靴",
    category: "Foot",
    requires: { strength: 0, intelligence: 0, agility: 50, spirit: 0 },
  })
  await renderBag(
    bagWith([], {
      bonus: bonusOf({ agility: 5 }),
      equipment: [
        { slot: "Foot", quantity: 1, item: boots, active: true },
        { slot: "Accessory", quantity: 1, item: ring, active: true },
      ],
    }),
  )

  fireEvent.click(screen.getByRole("button", { name: "飾品：迅捷指環" }))

  expect(dollCell("腳部：旅人長靴").dataset.inactive).toBe("false")
  expect(details()).not.toHaveTextContent("旅人長靴")
})
