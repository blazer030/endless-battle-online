import { act, fireEvent, render, screen, within } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { makeCharacter } from "../../test/fixtures"
import { StageContext } from "../stage/stageContext"
import { BagScreen } from "./BagScreen"
import { bagWith, bonusOf, createBagApi, fighter, makeBagItem } from "./testing"

// 規格 action-feedback「Confirmation before equipment becomes inactive」與 bag-screen「Item actions」：
// 裸點敏捷 48，戒指敏捷 +5、靴子需求敏捷 50，頭盔沒有需求；背包裡的護符沒有敏捷
const agile = makeCharacter({ ...fighter, baseStats: { ...fighter.baseStats, agility: 48 } })
const ring = makeBagItem({
  inventoryId: 11,
  name: "迅捷指環",
  category: "Accessory",
  bonus: bonusOf({ agility: 5 }),
})
const boots = makeBagItem({
  inventoryId: 12,
  name: "旅人長靴",
  category: "Foot",
  refineLevel: 2,
  bonus: bonusOf({ defense: 20 }),
  requires: { strength: 0, intelligence: 0, agility: 50, spirit: 0 },
})
const helmet = makeBagItem({
  inventoryId: 13,
  name: "皮帽",
  category: "Head",
  bonus: bonusOf({ defense: 3 }),
})
const amulet = makeBagItem({ inventoryId: 14, name: "守護護符", category: "Accessory" })

const wearing = () =>
  bagWith([amulet], {
    bonus: bonusOf({ agility: 5, defense: 23 }),
    equipment: [
      { slot: "Head", quantity: 1, item: helmet, active: true },
      { slot: "Foot", quantity: 1, item: boots, active: true },
      { slot: "Accessory", quantity: 1, item: ring, active: true },
    ],
  })

const flush = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })

const renderBag = async () => {
  const api = createBagApi({
    getInventory: vi.fn().mockResolvedValue(wearing()),
    getMyCharacter: vi.fn().mockResolvedValue(agile),
    unequip: vi.fn().mockResolvedValue(wearing()),
    equip: vi.fn().mockResolvedValue(wearing()),
  })
  render(
    <StageContext value={{ height: 624, scale: 1 }}>
      <BagScreen api={api} character={agile} onCharacterChange={vi.fn()} onBack={vi.fn()} />
    </StageContext>,
  )
  await flush()
  return api
}

const details = () => screen.getByRole("region", { name: "道具詳情" })
const confirm = () => screen.getByRole("dialog", { name: "裝備會失效" })
const openSlot = (name: string) => fireEvent.click(screen.getByRole("button", { name }))

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: false })
})

afterEach(() => {
  vi.useRealTimers()
})

// Scenario「Unequipping asks first」
test("Unequip_AsksFirstWhenItMakesEquipmentInactive", async () => {
  const api = await renderBag()

  openSlot("飾品：迅捷指環")
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()

  expect(api.unequip).not.toHaveBeenCalled()
  expect(within(confirm()).getByText("卸下後以下裝備會失效")).toBeInTheDocument()
  expect(within(confirm()).getByText("還要卸下嗎？")).toBeInTheDocument()
  expect(
    within(confirm())
      .getAllByRole("listitem")
      .map((row) => row.textContent),
  ).toEqual(["旅人長靴 +2腳部"])
  expect(
    within(confirm())
      .getAllByRole("button")
      .map((button) => button.textContent),
  ).toEqual(["取消", "卸下"])
})

const askUnequipRing = async () => {
  openSlot("飾品：迅捷指環")
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()
}

// Scenario「Cancel does nothing」：取消與點遮罩都只關彈窗，詳情卡還開著
test.each(["取消", "遮罩"])("Unequip_CancelByThe%sDoesNothing", async (how) => {
  const api = await renderBag()
  await askUnequipRing()

  if (how === "取消") fireEvent.click(within(confirm()).getByRole("button", { name: "取消" }))
  else fireEvent.click(document.querySelector(".popup-scrim")!)
  await act(async () => {
    await vi.advanceTimersByTimeAsync(1000)
  })

  expect(screen.queryByRole("dialog", { name: "裝備會失效" })).not.toBeInTheDocument()
  expect(api.unequip).not.toHaveBeenCalled()
  expect(details()).toBeInTheDocument()
})

// Scenario「Confirm carries out the action once」
test("Unequip_ConfirmSendsOnceWithTheUsualNotice", async () => {
  const api = await renderBag()
  await askUnequipRing()

  fireEvent.click(within(confirm()).getByRole("button", { name: "卸下" }))
  await flush()

  expect(api.unequip).toHaveBeenCalledTimes(1)
  expect(api.unequip).toHaveBeenCalledWith("Accessory")
  expect(screen.getByRole("status")).toHaveTextContent("已卸下 迅捷指環")
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
  expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
})

// Scenario「No newly inactive equipment, no question」
test("Unequip_SendsDirectlyWhenNothingBecomesInactive", async () => {
  const api = await renderBag()

  openSlot("頭部：皮帽")
  fireEvent.click(within(details()).getByRole("button", { name: "卸下" }))
  await flush()

  expect(screen.queryByRole("dialog", { name: "裝備會失效" })).not.toBeInTheDocument()
  expect(api.unequip).toHaveBeenCalledWith("Head")
})

// 規格 bag-screen Scenario「Equipping that makes another item inactive asks first」
test("Equip_AsksFirstWhenItMakesEquipmentInactive", async () => {
  const api = await renderBag()

  fireEvent.click(screen.getByRole("tab", { name: "飾品" }))
  fireEvent.click(screen.getByRole("button", { name: "守護護符" }))
  fireEvent.click(within(details()).getByRole("button", { name: "裝備" }))
  await flush()

  expect(api.equip).not.toHaveBeenCalled()
  expect(within(confirm()).getByText("換上後以下裝備會失效")).toBeInTheDocument()
  expect(within(confirm()).getByText("還要裝備嗎？")).toBeInTheDocument()
  expect(within(confirm()).getByRole("listitem")).toHaveTextContent("旅人長靴 +2")

  fireEvent.click(within(confirm()).getByRole("button", { name: "裝備" }))
  await flush()

  expect(api.equip).toHaveBeenCalledWith(14)
  expect(screen.getByRole("status")).toHaveTextContent("已裝備 守護護符")
})
