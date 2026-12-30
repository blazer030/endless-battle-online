import { act, fireEvent, screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { ApiError } from "../../api/client"
import type { InventoryVo } from "../../game/inventory"
import { makeItem } from "../../test/fixtures"
import {
  allShown,
  cardText,
  cell,
  chooseCategory,
  click,
  isSpeaking,
  openBag,
  openEquipment,
  options,
  pressBackground,
  renderBag,
  shown,
  spoken,
  wait,
} from "./bagScreenTesting"
import { bagWith, smallSupply, steelSword, wornSword } from "./testing"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

const protectedSword = { ...steelSword, locked: true }
const axe = makeItem({
  inventoryId: 9,
  name: "巨斧",
  requires: { strength: 99, intelligence: 0, agility: 0, spirit: 0 },
})

test("EquipmentLock_DistinctFromWearability", async () => {
  const { api } = await renderBag({
    inventory: bagWith([protectedSword, axe, smallSupply]),
    api: { setEquipmentLocked: vi.fn().mockResolvedValue(bagWith([steelSword, axe, smallSupply])) },
  })
  await openBag()
  expect(cell("鋼劍")).toHaveAccessibleDescription(/已鎖定/)
  expect(cell("鋼劍")).not.toHaveAttribute("data-unmet")
  expect(cell("巨斧")).toHaveAttribute("data-unmet")
  expect(cell("巨斧")).not.toHaveAccessibleDescription(/已鎖定/)

  screen.getByTestId("bag-grid").scrollTop = 60
  await click("鋼劍")
  expect(cardText()).toContain("已鎖定")
  expect(shown("button", "裝備")).toBeEnabled()
  expect(shown("button", "賣出")).toBeDisabled()
  expect(shown("button", "解鎖鋼劍")).toHaveAttribute("aria-pressed", "true")
  await click("解鎖鋼劍")
  expect(api.setEquipmentLocked).toHaveBeenCalledExactlyOnceWith(steelSword.inventoryId, false)
  expect(api.sell).not.toHaveBeenCalled()
  expect(shown("button", "鎖定鋼劍")).toHaveAttribute("aria-pressed", "false")
  expect(shown("button", "賣出")).toBeEnabled()
  await click("取消")
  expect(screen.getByTestId("bag-grid").scrollTop).toBe(60)
  await click("巨斧")
  expect(shown("button", "裝備")).toBeDisabled()
  expect(shown("button", "鎖定巨斧")).toBeEnabled()
  await click("取消")
  await chooseCategory("道具")
  await click("小補給藥劑")
  expect(allShown("button", { name: /鎖/ })).toHaveLength(0)
})

test("目前裝備、換裝與釘選列保留鎖頭和失效狀態，解鎖不會卸下", async () => {
  const wearing = (locked: boolean) =>
    bagWith([protectedSword], {
      equipment: [{ slot: "Weapon", item: { ...wornSword, locked }, active: false }],
    })
  const { api } = await renderBag({
    inventory: wearing(true),
    api: { setEquipmentLocked: vi.fn().mockResolvedValue(wearing(false)) },
  })
  await openEquipment()
  expect(shown("button", "武器 鐵劍 +2")).toHaveAccessibleDescription(/已鎖定/)
  await click("武器 鐵劍 +2")
  expect(shown("button", "鋼劍")).toHaveAccessibleDescription(/已鎖定/)
  expect(shown("button", "鐵劍 +2")).toHaveAccessibleDescription(/已鎖定/)
  await click("鐵劍 +2")
  expect(spoken().result).toBe("失效中")
  expect(options()).toEqual(["卸下", "取消"])
  await click(/^解鎖鐵劍/)
  expect(api.setEquipmentLocked).toHaveBeenCalledExactlyOnceWith(wornSword.inventoryId, false)
  expect(api.unequip).not.toHaveBeenCalled()
  expect(spoken().result).toBe("失效中")
  await click("取消")
  expect(shown("button", "鐵劍 +2")).not.toHaveAccessibleDescription(/已鎖定/)
  await click("鋼劍")
  expect(shown("button", "解鎖鋼劍")).toBeEnabled()
  expect(options()).toEqual(["裝備", "取消"])
})

test("鎖定等待中連按只送一次，收到背包才換鎖頭", async () => {
  let finish: (inventory: InventoryVo) => void = () => {}
  const pending = new Promise<InventoryVo>((resolve) => {
    finish = resolve
  })
  const { api } = await renderBag({
    inventory: bagWith([steelSword]),
    api: { setEquipmentLocked: vi.fn().mockReturnValue(pending) },
  })
  await openBag()
  await click("鋼劍")
  const button = shown("button", "鎖定鋼劍")
  fireEvent.click(button)
  fireEvent.click(button)
  fireEvent.click(shown("button", "賣出"))
  expect(button).toHaveAttribute("aria-pressed", "false")
  expect(api.setEquipmentLocked).toHaveBeenCalledExactlyOnceWith(steelSword.inventoryId, true)
  await act(async () => finish(bagWith([protectedSword])))
  await wait(1000)
  expect(shown("button", "解鎖鋼劍")).toBeEnabled()
  expect(shown("button", "賣出")).toBeDisabled()
})

test("鎖定回應不明又讀不到時只重讀，讀到後留在卡上", async () => {
  const { api } = await renderBag({
    api: {
      getInventory: vi
        .fn()
        .mockResolvedValueOnce(bagWith([steelSword]))
        .mockRejectedValueOnce(new Error())
        .mockResolvedValue(bagWith([protectedSword])),
      setEquipmentLocked: vi.fn().mockRejectedValue(new Error()),
    },
  })
  await openBag()
  await click("鋼劍")
  await click("鎖定鋼劍")
  expect(spoken().result).toBe("連線失敗")
  await pressBackground()
  expect(
    allShown("button", { name: /^賣出/ }).filter((button) => !button.hasAttribute("disabled")),
  ).toHaveLength(0)
  await click("再試一次")
  expect(api.getInventory).toHaveBeenCalledTimes(3)
  expect(api.setEquipmentLocked).toHaveBeenCalledOnce()
  expect(shown("button", "解鎖鋼劍")).toBeEnabled()
  expect(shown("button", "賣出")).toBeDisabled()
})

test.each(["EQUIPMENT_LOCKED", "CONCURRENT_UPDATE"])(
  "單賣被 %s 拒絕後依最新背包回到道具卡或清單",
  async (reason) => {
    const locked = reason === "EQUIPMENT_LOCKED"
    const { api } = await renderBag({
      api: {
        getInventory: vi
          .fn()
          .mockResolvedValueOnce(bagWith([steelSword]))
          .mockResolvedValue(bagWith(locked ? [protectedSword] : [])),
        sell: vi.fn().mockRejectedValue(new ApiError(locked ? 400 : 409, [reason])),
      },
    })
    await openBag()
    await click("鋼劍")
    await click("賣出")
    await click(/^賣出/)
    expect(spoken()).toMatchObject(
      locked
        ? { result: "裝備已鎖定", line: "這件裝備無法賣出。" }
        : { result: "資料已更新", line: "再確認一次背包吧。" },
    )
    await pressBackground()
    if (locked) expect(shown("button", "賣出")).toBeDisabled()
    else expect(isSpeaking()).toBe(false)
    expect(api.sell).toHaveBeenCalledOnce()
    expect(api.getInventory).toHaveBeenCalledTimes(2)
  },
)
